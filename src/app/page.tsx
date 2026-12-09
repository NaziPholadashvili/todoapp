"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  PRIORITIES,
  PRIORITY_RANK,
  STATUSES,
  TYPES,
  addDays,
  issueKey,
  loadState,
  saveState,
  todayString,
  type Issue,
  type IssueDraft,
  type IssueType,
  type Priority,
  type Status,
} from "@/lib/issues";
import { deleteFiles } from "@/lib/attachments";
import Board from "@/components/Board";
import ListView from "@/components/ListView";
import IssueModal from "@/components/IssueModal";
import {
  Avatar,
  BoardIcon,
  ListIcon,
  PlusIcon,
  PriorityIcon,
  SearchIcon,
  XIcon,
} from "@/components/Icons";

type View = "board" | "list";
type Sort = "priority" | "newest" | "oldest" | "due" | "key" | "az";
type Modal = { mode: "create"; status: Status } | { mode: "edit"; id: string } | null;

const UNASSIGNED = "__unassigned__";

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`h-9 rounded-md px-3 text-sm font-medium transition ${
        on
          ? "bg-blue-600 text-white shadow-sm"
          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}

export default function Home() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [nextKey, setNextKey] = useState(1);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("board");
  const [modal, setModal] = useState<Modal>(null);

  // search tools
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<"all" | IssueType>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | Priority>("all");
  const [labelFilter, setLabelFilter] = useState("all");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [onlyThisWeek, setOnlyThisWeek] = useState(false);
  const [onlyFiles, setOnlyFiles] = useState(false);
  const [onlyHighPlus, setOnlyHighPlus] = useState(false);
  const [sort, setSort] = useState<Sort>("priority");

  useEffect(() => {
    const s = loadState();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved data once, in the browser
    setIssues(s.issues);
    setNextKey(s.nextKey);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveState({ issues, nextKey });
  }, [issues, nextKey, loaded]);

  const today = loaded ? todayString() : "";

  // ---------- actions ----------

  function createIssue(draft: IssueDraft) {
    setIssues((list) => [
      ...list,
      { ...draft, id: crypto.randomUUID(), key: nextKey, createdAt: Date.now() },
    ]);
    setNextKey((k) => k + 1);
    setModal(null);
  }

  function updateIssue(id: string, changes: Partial<Issue>) {
    setIssues((list) => list.map((i) => (i.id === id ? { ...i, ...changes } : i)));
  }

  function deleteIssue(issue: Issue) {
    if (!confirm(`Delete ${issueKey(issue)} "${issue.title}"? This can't be undone.`)) return;
    deleteFiles(issue.attachments.map((a) => a.id));
    setIssues((list) => list.filter((i) => i.id !== issue.id));
    setModal(null);
  }

  const closeModal = useCallback(() => setModal(null), []);

  function clearFilters() {
    setQuery("");
    setPeople([]);
    setTypeFilter("all");
    setPriorityFilter("all");
    setLabelFilter("all");
    setOnlyOverdue(false);
    setOnlyThisWeek(false);
    setOnlyFiles(false);
    setOnlyHighPlus(false);
  }

  // ---------- derived data ----------

  const assignees = useMemo(
    () => [...new Set(issues.map((i) => i.assignee).filter(Boolean))].sort(),
    [issues]
  );
  const hasUnassigned = issues.some((i) => !i.assignee);
  const allLabels = useMemo(
    () => [...new Set(issues.flatMap((i) => i.labels))].sort(),
    [issues]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const weekEnd = today ? addDays(today, 7) : "";
    const list = issues.filter((i) => {
      if (q) {
        const haystack = `${issueKey(i)} ${i.title} ${i.description} ${i.assignee} ${i.labels.join(" ")} ${i.attachments.map((a) => a.name).join(" ")}`;
        if (!haystack.toLowerCase().includes(q)) return false;
      }
      if (people.length && !people.includes(i.assignee || UNASSIGNED)) return false;
      if (typeFilter !== "all" && i.type !== typeFilter) return false;
      if (priorityFilter !== "all" && i.priority !== priorityFilter) return false;
      if (labelFilter !== "all" && !i.labels.includes(labelFilter)) return false;
      if (onlyHighPlus && PRIORITY_RANK[i.priority] > PRIORITY_RANK.high) return false;
      if (onlyFiles && i.attachments.length === 0) return false;
      if (onlyOverdue && !(i.due && i.due < today && i.status !== "done")) return false;
      if (onlyThisWeek && !(i.due && i.due >= today && i.due <= weekEnd)) return false;
      return true;
    });
    return list.sort((a, b) => {
      switch (sort) {
        case "newest":
          return b.createdAt - a.createdAt;
        case "oldest":
          return a.createdAt - b.createdAt;
        case "key":
          return a.key - b.key;
        case "az":
          return a.title.localeCompare(b.title);
        case "due":
          if (!a.due) return b.due ? 1 : 0;
          if (!b.due) return -1;
          return a.due.localeCompare(b.due);
        default:
          return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.key - b.key;
      }
    });
  }, [
    issues, query, people, typeFilter, priorityFilter, labelFilter,
    onlyHighPlus, onlyFiles, onlyOverdue, onlyThisWeek, sort, today,
  ]);

  const filtersActive =
    query !== "" ||
    people.length > 0 ||
    typeFilter !== "all" ||
    priorityFilter !== "all" ||
    labelFilter !== "all" ||
    onlyOverdue ||
    onlyThisWeek ||
    onlyFiles ||
    onlyHighPlus;

  const counts = STATUSES.map((s) => ({
    ...s,
    count: issues.filter((i) => i.status === s.id).length,
  }));
  const doneCount = counts.find((c) => c.id === "done")!.count;
  const progress = issues.length ? Math.round((doneCount / issues.length) * 100) : 0;
  const overdueCount = issues.filter(
    (i) => i.due && today && i.due < today && i.status !== "done"
  ).length;

  const editing = modal?.mode === "edit" ? issues.find((i) => i.id === modal.id) ?? null : null;

  const selectClass =
    "h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-700 outline-none transition hover:bg-slate-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-200";

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-blue-50 via-sky-50 to-blue-100">
      {/* Top navigation */}
      <nav className="sticky top-0 z-30 flex h-14 items-center gap-4 bg-gradient-to-r from-blue-800 to-blue-600 px-4 text-white shadow-md">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/15">
            <BoardIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">TaskFlow</span>
        </div>
        <span className="hidden text-sm text-blue-100 sm:inline">Your work</span>
        <span className="hidden text-sm text-blue-100 sm:inline">Projects</span>
        <button
          onClick={() => setModal({ mode: "create", status: "todo" })}
          className="flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
        >
          <PlusIcon /> Create
        </button>
        <div className="relative ml-auto hidden md:block">
          <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="h-8 w-56 rounded-md bg-white/15 pl-8 pr-3 text-sm text-white outline-none ring-1 ring-white/20 placeholder:text-blue-200 focus:bg-white focus:text-slate-800 focus:placeholder:text-slate-400"
          />
        </div>
        <Avatar name="Me" className="h-8 w-8 text-xs md:ml-0 ml-auto" />
      </nav>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden w-60 shrink-0 flex-col gap-6 bg-blue-900 p-4 text-blue-100 lg:flex">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-gradient-to-br from-sky-400 to-blue-500 text-lg font-bold text-white">
              T
            </span>
            <div>
              <p className="font-semibold text-white">My Todos</p>
              <p className="text-xs text-blue-300">Software project</p>
            </div>
          </div>

          <div>
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              Planning
            </p>
            {(
              [
                ["board", "Board", BoardIcon],
                ["list", "List", ListIcon],
              ] as const
            ).map(([id, text, Icon]) => (
              <button
                key={id}
                onClick={() => setView(id)}
                className={`mb-1 flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-sm transition ${
                  view === id
                    ? "bg-white/15 font-semibold text-white"
                    : "hover:bg-white/10"
                }`}
              >
                <Icon /> {text}
              </button>
            ))}
          </div>

          <div>
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              Progress
            </p>
            <div className="rounded-md bg-white/10 p-3">
              <div className="flex justify-between text-sm">
                <span>{doneCount} of {issues.length} done</span>
                <span className="font-semibold text-white">{progress}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <ul className="mt-3 space-y-1 text-xs">
                {counts.map((c) => (
                  <li key={c.id} className="flex justify-between">
                    <span>{c.label}</span>
                    <span className="font-semibold text-white">{c.count}</span>
                  </li>
                ))}
                {overdueCount > 0 && (
                  <li className="flex justify-between text-red-300">
                    <span>Overdue</span>
                    <span className="font-semibold">{overdueCount}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <p className="text-sm text-slate-500">
            Projects <span className="mx-1">/</span> My Todos
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-800">
              {view === "board" ? "TODO board" : "All issues"}
            </h1>
            <div className="ml-auto flex rounded-md border border-slate-300 bg-white p-0.5 lg:hidden">
              {(["board", "list"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`rounded px-3 py-1 text-sm capitalize ${
                    view === v ? "bg-blue-600 text-white" : "text-slate-600"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Search tools */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search issues"
                aria-label="Search issues"
                className="h-9 w-52 rounded-md border border-slate-300 bg-white pl-8 pr-8 text-sm text-slate-800 outline-none transition focus:w-64 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              )}
            </div>

            {(assignees.length > 0 || hasUnassigned) && (
              <div className="flex items-center pl-1" aria-label="Filter by assignee">
                {[...assignees, ...(hasUnassigned ? [UNASSIGNED] : [])].map((name) => {
                  const on = people.includes(name);
                  return (
                    <button
                      key={name}
                      onClick={() =>
                        setPeople((p) => (on ? p.filter((x) => x !== name) : [...p, name]))
                      }
                      aria-pressed={on}
                      title={name === UNASSIGNED ? "Unassigned" : name}
                      className={`-ml-1 rounded-full transition hover:z-10 hover:-translate-y-0.5 ${
                        on ? "z-10 ring-2 ring-blue-600 ring-offset-1" : ""
                      }`}
                    >
                      <Avatar
                        name={name === UNASSIGNED ? "" : name}
                        className="h-8 w-8 text-[11px]"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "all" | IssueType)}
              aria-label="Filter by type"
              className={selectClass}
            >
              <option value="all">All types</option>
              {TYPES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as "all" | Priority)}
              aria-label="Filter by priority"
              className={selectClass}
            >
              <option value="all">All priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>

            {allLabels.length > 0 && (
              <select
                value={labelFilter}
                onChange={(e) => setLabelFilter(e.target.value)}
                aria-label="Filter by label"
                className={selectClass}
              >
                <option value="all">All labels</option>
                {allLabels.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            )}

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort"
              className={selectClass}
            >
              <option value="priority">Sort: Priority</option>
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="due">Sort: Due date</option>
              <option value="key">Sort: Key</option>
              <option value="az">Sort: A → Z</option>
            </select>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Quick filters
            </span>
            <Chip on={onlyHighPlus} onClick={() => setOnlyHighPlus((v) => !v)}>
              <span className="flex items-center gap-1">
                <PriorityIcon priority="highest" className="h-3.5 w-3.5" />
                High & highest
              </span>
            </Chip>
            <Chip on={onlyOverdue} onClick={() => setOnlyOverdue((v) => !v)}>
              Overdue
            </Chip>
            <Chip on={onlyThisWeek} onClick={() => setOnlyThisWeek((v) => !v)}>
              Due this week
            </Chip>
            <Chip on={onlyFiles} onClick={() => setOnlyFiles((v) => !v)}>
              Has files
            </Chip>
            {filtersActive && (
              <button
                onClick={clearFilters}
                className="h-9 px-2 text-sm font-medium text-blue-700 hover:underline"
              >
                Clear filters
              </button>
            )}
            <span className="ml-auto text-sm text-slate-500">
              {visible.length} of {issues.length} issues
            </span>
          </div>

          <div className="mt-5">
            {!loaded ? (
              <p className="py-20 text-center text-slate-400">Loading…</p>
            ) : view === "board" ? (
              <Board
                issues={visible}
                today={today}
                onOpen={(id) => setModal({ mode: "edit", id })}
                onMove={(id, status) => updateIssue(id, { status })}
                onCreate={(status) => setModal({ mode: "create", status })}
              />
            ) : (
              <ListView
                issues={visible}
                today={today}
                onOpen={(id) => setModal({ mode: "edit", id })}
                onMove={(id, status) => updateIssue(id, { status })}
              />
            )}
          </div>
        </main>
      </div>

      {modal && (
        <IssueModal
          key={modal.mode === "edit" ? modal.id : "new"}
          issue={editing}
          defaultStatus={modal.mode === "create" ? modal.status : "todo"}
          knownAssignees={assignees}
          onClose={closeModal}
          onDelete={editing ? () => deleteIssue(editing) : undefined}
          onSave={(draft) => {
            if (editing) {
              updateIssue(editing.id, draft);
              setModal(null);
            } else {
              createIssue(draft);
            }
          }}
        />
      )}
    </div>
  );
}
