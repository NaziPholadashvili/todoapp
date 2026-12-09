export type Priority = "highest" | "high" | "medium" | "low" | "lowest";
export type Status = "todo" | "inprogress" | "review" | "done";
export type IssueType = "task" | "bug" | "story";

export type Attachment = {
  id: string;
  name: string;
  size: number;
  type: string;
};

export type Issue = {
  id: string;
  key: number;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  type: IssueType;
  assignee: string;
  labels: string[];
  due: string; // "YYYY-MM-DD" or ""
  attachments: Attachment[];
  createdAt: number;
};

export type IssueDraft = Omit<Issue, "id" | "key" | "createdAt">;

export const PROJECT_KEY = "TODO";

export const STATUSES: { id: Status; label: string }[] = [
  { id: "todo", label: "To Do" },
  { id: "inprogress", label: "In Progress" },
  { id: "review", label: "In Review" },
  { id: "done", label: "Done" },
];

export const PRIORITIES: { id: Priority; label: string }[] = [
  { id: "highest", label: "Highest" },
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
  { id: "lowest", label: "Lowest" },
];

export const PRIORITY_RANK: Record<Priority, number> = {
  highest: 0,
  high: 1,
  medium: 2,
  low: 3,
  lowest: 4,
};

export const TYPES: { id: IssueType; label: string }[] = [
  { id: "task", label: "Task" },
  { id: "bug", label: "Bug" },
  { id: "story", label: "Story" },
];

export function issueKey(issue: Pick<Issue, "key">) {
  return `${PROJECT_KEY}-${issue.key}`;
}

// ---------- dates ----------

export function todayString() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function formatDue(due: string) {
  return new Date(due + "T00:00:00").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// ---------- saving / loading ----------

const STORAGE_KEY = "jira-todos";
const OLD_STORAGE_KEY = "todos";

type Saved = { issues: Issue[]; nextKey: number };

const VALID_PRIORITIES = PRIORITIES.map((p) => p.id) as string[];
const VALID_STATUSES = STATUSES.map((s) => s.id) as string[];
const VALID_TYPES = TYPES.map((t) => t.id) as string[];

// Accepts both the new format and todos saved by the earlier versions of the app.
function normalize(raw: Record<string, unknown>[]): Issue[] {
  return raw.map((r, i) => {
    const status = VALID_STATUSES.includes(r.status as string)
      ? (r.status as Status)
      : r.done
        ? "done"
        : "todo";
    return {
      id: (r.id as string) ?? crypto.randomUUID(),
      key: typeof r.key === "number" ? r.key : i + 1,
      title: ((r.title ?? r.text) as string) ?? "",
      description: (r.description as string) ?? "",
      status,
      priority: VALID_PRIORITIES.includes(r.priority as string)
        ? (r.priority as Priority)
        : "medium",
      type: VALID_TYPES.includes(r.type as string) ? (r.type as IssueType) : "task",
      assignee: (r.assignee as string) ?? "",
      labels: Array.isArray(r.labels) ? (r.labels as string[]) : [],
      due: (r.due as string) ?? "",
      attachments: Array.isArray(r.attachments) ? (r.attachments as Attachment[]) : [],
      createdAt: typeof r.createdAt === "number" ? r.createdAt : i,
    };
  });
}

export function loadState(): Saved {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      const issues = normalize(data.issues ?? []);
      return { issues, nextKey: data.nextKey ?? issues.length + 1 };
    }
    const old = localStorage.getItem(OLD_STORAGE_KEY);
    if (old) {
      const issues = normalize(JSON.parse(old));
      return { issues, nextKey: issues.length + 1 };
    }
  } catch {
    // broken data: start fresh
  }
  return { issues: [], nextKey: 1 };
}

export function saveState(state: Saved) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
