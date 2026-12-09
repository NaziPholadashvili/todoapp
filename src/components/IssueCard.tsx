import { formatDue, issueKey, type Issue } from "@/lib/issues";
import { Avatar, CalendarIcon, PaperclipIcon, PriorityIcon, TypeIcon } from "./Icons";

export default function IssueCard({
  issue,
  today,
  onOpen,
}: {
  issue: Issue;
  today: string;
  onOpen: () => void;
}) {
  const done = issue.status === "done";
  const overdue = !done && issue.due !== "" && issue.due < today;

  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", issue.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      onClick={onOpen}
      className="group w-full cursor-grab rounded-md border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-md active:cursor-grabbing"
    >
      <p
        className={`text-sm leading-snug ${
          done ? "text-slate-500 line-through" : "text-slate-800"
        }`}
      >
        {issue.title}
      </p>

      {(issue.labels.length > 0 || issue.due) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {issue.labels.map((l) => (
            <span
              key={l}
              className="rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-blue-800"
            >
              {l}
            </span>
          ))}
          {issue.due && (
            <span
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                overdue
                  ? "bg-red-100 text-red-700"
                  : done
                    ? "bg-slate-100 text-slate-500"
                    : "bg-slate-100 text-slate-700"
              }`}
            >
              <CalendarIcon className="h-3 w-3" />
              {issue.due === today ? "Today" : formatDue(issue.due)}
            </span>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        <TypeIcon type={issue.type} />
        <span
          className={`text-xs font-semibold ${
            done ? "text-slate-400 line-through" : "text-slate-500"
          }`}
        >
          {issueKey(issue)}
        </span>
        <span className="ml-auto flex items-center gap-2">
          {issue.attachments.length > 0 && (
            <span
              className="flex items-center gap-0.5 text-xs text-slate-500"
              title={`${issue.attachments.length} attachment(s)`}
            >
              <PaperclipIcon className="h-3.5 w-3.5" />
              {issue.attachments.length}
            </span>
          )}
          <PriorityIcon priority={issue.priority} />
          <Avatar name={issue.assignee} className="h-6 w-6 text-[10px]" />
        </span>
      </div>
    </button>
  );
}
