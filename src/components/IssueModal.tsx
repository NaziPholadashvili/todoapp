"use client";

import { useEffect, useRef, useState } from "react";
import {
  PRIORITIES,
  STATUSES,
  TYPES,
  formatSize,
  issueKey,
  type Attachment,
  type Issue,
  type IssueDraft,
  type Priority,
  type Status,
  type IssueType,
} from "@/lib/issues";
import {
  MAX_FILE_SIZE,
  deleteFiles,
  downloadFile,
  getFile,
  putFile,
} from "@/lib/attachments";
import {
  Avatar,
  DownloadIcon,
  FileIcon,
  PriorityIcon,
  TrashIcon,
  TypeIcon,
  UploadIcon,
  XIcon,
} from "./Icons";

function ImageThumb({ id, name }: { id: string; name: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    getFile(id).then((blob) => {
      if (blob && !cancelled) {
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      }
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);
  if (!url) return <div className="h-full w-full animate-pulse bg-slate-200" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={name} className="h-full w-full object-cover" />;
}

const field =
  "w-full rounded-md border-2 border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none transition hover:bg-slate-100 focus:border-blue-500 focus:bg-white";
const label = "mb-1 block text-xs font-semibold text-slate-600";

export default function IssueModal({
  issue,
  defaultStatus,
  knownAssignees,
  onSave,
  onDelete,
  onClose,
}: {
  issue: Issue | null; // null = create a new issue
  defaultStatus: Status;
  knownAssignees: string[];
  onSave: (draft: IssueDraft) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(issue?.title ?? "");
  const [description, setDescription] = useState(issue?.description ?? "");
  const [type, setType] = useState<IssueType>(issue?.type ?? "task");
  const [status, setStatus] = useState<Status>(issue?.status ?? defaultStatus);
  const [priority, setPriority] = useState<Priority>(issue?.priority ?? "medium");
  const [assignee, setAssignee] = useState(issue?.assignee ?? "");
  const [labels, setLabels] = useState(issue?.labels.join(", ") ?? "");
  const [due, setDue] = useState(issue?.due ?? "");
  const [attachments, setAttachments] = useState<Attachment[]>(issue?.attachments ?? []);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  // Files uploaded while this window is open (deleted again if you cancel),
  // and saved files you removed (deleted for real only when you save).
  const added = useRef<string[]>([]);
  const removed = useRef<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  function cancel() {
    deleteFiles(added.current);
    onClose();
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        deleteFiles(added.current);
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function addFiles(files: FileList | File[]) {
    setError("");
    setUploading(true);
    const tooBig: string[] = [];
    const next: Attachment[] = [];
    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_SIZE) {
        tooBig.push(file.name);
        continue;
      }
      const id = crypto.randomUUID();
      await putFile(id, file);
      added.current.push(id);
      next.push({ id, name: file.name, size: file.size, type: file.type });
    }
    setAttachments((a) => [...a, ...next]);
    setUploading(false);
    if (tooBig.length) setError(`Too big (max 10 MB): ${tooBig.join(", ")}`);
    if (fileInput.current) fileInput.current.value = "";
  }

  function removeAttachment(id: string) {
    setAttachments((a) => a.filter((x) => x.id !== id));
    if (added.current.includes(id)) {
      added.current = added.current.filter((x) => x !== id);
      deleteFiles([id]);
    } else {
      removed.current.push(id);
    }
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Summary is required.");
      return;
    }
    deleteFiles(removed.current);
    onSave({
      title: title.trim(),
      description: description.trim(),
      type,
      status,
      priority,
      assignee: assignee.trim(),
      labels: labels
        .split(",")
        .map((l) => l.trim().toLowerCase())
        .filter(Boolean)
        .filter((l, i, arr) => arr.indexOf(l) === i),
      due,
      attachments,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px] sm:p-10"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) cancel();
      }}
    >
      <form
        onSubmit={save}
        className="w-full max-w-3xl overflow-hidden rounded-lg bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4">
          <TypeIcon type={type} />
          <span className="text-sm font-medium text-slate-500">
            {issue ? issueKey(issue) : "Create issue"}
          </span>
          <button
            type="button"
            onClick={cancel}
            aria-label="Close"
            className="ml-auto rounded p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-[1fr_240px]">
          {/* Main column */}
          <div className="space-y-4">
            <div>
              <label className={label} htmlFor="summary">
                Summary <span className="text-red-500">*</span>
              </label>
              <input
                id="summary"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className={`${field} text-base font-medium`}
              />
            </div>

            <div>
              <label className={label} htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Add more details…"
                className={`${field} resize-y`}
              />
            </div>

            {/* Attachments */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className={label}>
                  Attachments {attachments.length > 0 && `(${attachments.length})`}
                </span>
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <UploadIcon className="h-3.5 w-3.5" />
                  Upload file
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  multiple
                  hidden
                  onChange={(e) => e.target.files && addFiles(e.target.files)}
                />
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInput.current?.click()}
                className={`cursor-pointer rounded-md border-2 border-dashed px-4 py-4 text-center text-sm transition ${
                  dragging
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-300 text-slate-500 hover:border-blue-400 hover:bg-blue-50/50"
                }`}
              >
                {uploading
                  ? "Uploading…"
                  : "Drop files here or click to browse (max 10 MB each)"}
              </div>

              {attachments.length > 0 && (
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {attachments.map((a) => (
                    <li
                      key={a.id}
                      className="group overflow-hidden rounded-md border border-slate-200 bg-white"
                    >
                      <div className="flex h-20 items-center justify-center bg-slate-50 text-slate-400">
                        {a.type.startsWith("image/") ? (
                          <ImageThumb id={a.id} name={a.name} />
                        ) : (
                          <FileIcon className="h-8 w-8" />
                        )}
                      </div>
                      <div className="flex items-center gap-1 px-2 py-1.5">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-slate-700" title={a.name}>
                            {a.name}
                          </p>
                          <p className="text-[10px] text-slate-400">{formatSize(a.size)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadFile(a.id, a.name)}
                          aria-label={`Download ${a.name}`}
                          className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <DownloadIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeAttachment(a.id)}
                          aria-label={`Remove ${a.name}`}
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <XIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
            )}
          </div>

          {/* Details side panel */}
          <aside className="space-y-4 rounded-md border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-700">Details</h3>

            <div>
              <label className={label} htmlFor="status">Status</label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as Status)}
                className={field}
              >
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={label} htmlFor="type">Issue type</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                  <TypeIcon type={type} />
                </span>
                <select
                  id="type"
                  value={type}
                  onChange={(e) => setType(e.target.value as IssueType)}
                  className={`${field} pl-9`}
                >
                  {TYPES.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={label} htmlFor="priority">Priority</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                  <PriorityIcon priority={priority} />
                </span>
                <select
                  id="priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className={`${field} pl-9`}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={label} htmlFor="assignee">Assignee</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2">
                  <Avatar name={assignee.trim()} className="h-6 w-6 text-[10px]" />
                </span>
                <input
                  id="assignee"
                  list="assignees"
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  placeholder="Unassigned"
                  className={`${field} pl-10`}
                />
                <datalist id="assignees">
                  {knownAssignees.map((a) => (
                    <option key={a} value={a} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label className={label} htmlFor="due">Due date</label>
              <input
                id="due"
                type="date"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className={field}
              />
            </div>

            <div>
              <label className={label} htmlFor="labels">Labels</label>
              <input
                id="labels"
                value={labels}
                onChange={(e) => setLabels(e.target.value)}
                placeholder="frontend, urgent"
                className={field}
              />
              <p className="mt-1 text-[11px] text-slate-400">Separate with commas</p>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          {issue && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <TrashIcon /> Delete
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={cancel}
              className="rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
            >
              {issue ? "Save changes" : "Create"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
