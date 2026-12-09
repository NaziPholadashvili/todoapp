import type { IssueType, Priority } from "@/lib/issues";

type P = { className?: string };

const PRIORITY_COLOR: Record<Priority, string> = {
  highest: "#CD1317",
  high: "#E9494A",
  medium: "#E97F33",
  low: "#2D8738",
  lowest: "#57A55A",
};

export function PriorityIcon({ priority, className = "h-4 w-4" }: { priority: Priority } & P) {
  const c = PRIORITY_COLOR[priority];
  const props = {
    fill: "none",
    stroke: c,
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 16 16" className={className} aria-label={`${priority} priority`}>
      <title>{`${priority[0].toUpperCase()}${priority.slice(1)} priority`}</title>
      {priority === "highest" && (
        <>
          <path d="M3 8l5-4 5 4" {...props} />
          <path d="M3 12.5l5-4 5 4" {...props} />
        </>
      )}
      {priority === "high" && <path d="M3 10.5l5-5 5 5" {...props} />}
      {priority === "medium" && (
        <>
          <path d="M3 6h10" {...props} />
          <path d="M3 10h10" {...props} />
        </>
      )}
      {priority === "low" && <path d="M3 5.5l5 5 5-5" {...props} />}
      {priority === "lowest" && (
        <>
          <path d="M3 3.5l5 4 5-4" {...props} />
          <path d="M3 8l5 4 5-4" {...props} />
        </>
      )}
    </svg>
  );
}

export function TypeIcon({ type, className = "h-4 w-4" }: { type: IssueType } & P) {
  if (type === "bug")
    return (
      <svg viewBox="0 0 16 16" className={className} aria-label="Bug">
        <title>Bug</title>
        <rect width="16" height="16" rx="3" fill="#E5493A" />
        <circle cx="8" cy="8" r="3.5" fill="white" />
      </svg>
    );
  if (type === "story")
    return (
      <svg viewBox="0 0 16 16" className={className} aria-label="Story">
        <title>Story</title>
        <rect width="16" height="16" rx="3" fill="#63BA3C" />
        <path d="M5 4h6v8.5L8 10.5 5 12.5z" fill="white" />
      </svg>
    );
  return (
    <svg viewBox="0 0 16 16" className={className} aria-label="Task">
      <title>Task</title>
      <rect width="16" height="16" rx="3" fill="#4BADE8" />
      <path
        d="M4.5 8.2l2.3 2.3 4.7-5"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const AVATAR_COLORS = [
  "bg-blue-600",
  "bg-violet-600",
  "bg-teal-600",
  "bg-pink-600",
  "bg-orange-500",
  "bg-indigo-600",
  "bg-emerald-600",
];

export function Avatar({
  name,
  className = "h-7 w-7 text-[11px]",
}: { name: string } & P) {
  if (!name) {
    return (
      <span
        title="Unassigned"
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500 ${className}`}
      >
        <svg viewBox="0 0 16 16" className="h-3/5 w-3/5" fill="currentColor">
          <circle cx="8" cy="5" r="3" />
          <path d="M2 15c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5z" />
        </svg>
      </span>
    );
  }
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  const color = AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return (
    <span
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white ${color} ${className}`}
    >
      {initials}
    </span>
  );
}

function Svg({ className = "h-4 w-4", children }: P & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </Svg>
);
export const PaperclipIcon = (p: P) => (
  <Svg {...p}>
    <path d="M21 11.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l8.6-8.6a3.7 3.7 0 015.2 5.2l-8.6 8.6a1.8 1.8 0 01-2.6-2.6l8-8" />
  </Svg>
);
export const UploadIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
  </Svg>
);
export const DownloadIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />
  </Svg>
);
export const PlusIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);
export const XIcon = (p: P) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
export const TrashIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </Svg>
);
export const CalendarIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Svg>
);
export const BoardIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="4" width="5" height="16" rx="1" />
    <rect x="10" y="4" width="5" height="11" rx="1" />
    <rect x="17" y="4" width="4" height="7" rx="1" />
  </Svg>
);
export const ListIcon = (p: P) => (
  <Svg {...p}>
    <path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" />
  </Svg>
);
export const FileIcon = (p: P) => (
  <Svg {...p}>
    <path d="M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z" />
    <path d="M14 3v5h5" />
  </Svg>
);
