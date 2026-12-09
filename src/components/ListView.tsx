import {
  PRIORITIES,
  STATUSES,
  formatDue,
  issueKey,
  type Issue,
  type Status,
} from "@/lib/issues";
import { Avatar, PaperclipIcon, PriorityIcon, TypeIcon } from "./Icons";

const STATUS_STYLE: Record<Status, string> = {
  todo: "bg-slate-200 text-slate-700",
  inprogress: "bg-blue-100 text-blue-800",
  review: "bg-violet-100 text-violet-800",
  done: "bg-emerald-100 text-emerald-800",
};

export default function ListView({
  issues,
  today,
  onOpen,
  onMove,
}: {
  issues: Issue[];
  today: string;
  onOpen: (id: string) => void;
  onMove: (id: string, status: Status) => void;
}) {
  if (issues.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-4 py-16 text-center text-slate-500">
        No issues to show.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-3 py-2.5 font-semibold">Type</th>
            <th className="px-3 py-2.5 font-semibold">Key</th>
            <th className="px-3 py-2.5 font-semibold">Summary</th>
            <th className="px-3 py-2.5 font-semibold">Status</th>
            <th className="px-3 py-2.5 font-semibold">Priority</th>
            <th className="px-3 py-2.5 font-semibold">Assignee</th>
            <th className="px-3 py-2.5 font-semibold">Due</th>
            <th className="px-3 py-2.5 font-semibold">
              <PaperclipIcon className="h-3.5 w-3.5" />
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {issues.map((issue) => {
            const done = issue.status === "done";
            const overdue = !done && issue.due !== "" && issue.due < today;
            return (
              <tr key={issue.id} className="transition hover:bg-blue-50/50">
                <td className="px-3 py-2">
                  <TypeIcon type={issue.type} />
                </td>
                <td className="whitespace-nowrap px-3 py-2">
                  <button
                    onClick={() => onOpen(issue.id)}
                    className={`font-medium text-blue-700 hover:underline ${
                      done ? "line-through" : ""
                    }`}
                  >
                    {issueKey(issue)}
                  </button>
                </td>
                <td className="px-3 py-2">
                  <button
                    onClick={() => onOpen(issue.id)}
                    className="text-left text-slate-800 hover:text-blue-700 hover:underline"
                  >
                    {issue.title}
                  </button>
                  {issue.labels.map((l) => (
                    <span
                      key={l}
                      className="ml-1.5 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-blue-800"
                    >
                      {l}
                    </span>
                  ))}
                </td>
                <td className="px-3 py-2">
                  <select
                    value={issue.status}
                    onChange={(e) => onMove(issue.id, e.target.value as Status)}
                    aria-label={`Status of ${issueKey(issue)}`}
                    className={`cursor-pointer rounded px-2 py-1 text-xs font-semibold uppercase outline-none ${STATUS_STYLE[issue.status]}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <PriorityIcon priority={issue.priority} />
                    {PRIORITIES.find((p) => p.id === issue.priority)?.label}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <span className="flex items-center gap-2 text-slate-700">
                    <Avatar name={issue.assignee} className="h-6 w-6 text-[10px]" />
                    {issue.assignee || <span className="text-slate-400">Unassigned</span>}
                  </span>
                </td>
                <td
                  className={`whitespace-nowrap px-3 py-2 ${
                    overdue ? "font-semibold text-red-600" : "text-slate-600"
                  }`}
                >
                  {issue.due ? formatDue(issue.due) : "—"}
                </td>
                <td className="px-3 py-2 text-slate-500">
                  {issue.attachments.length || ""}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
