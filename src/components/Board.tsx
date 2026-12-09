"use client";

import { useState } from "react";
import { STATUSES, type Issue, type Status } from "@/lib/issues";
import IssueCard from "./IssueCard";
import { PlusIcon } from "./Icons";

const COLUMN_ACCENT: Record<Status, string> = {
  todo: "bg-slate-400",
  inprogress: "bg-blue-500",
  review: "bg-violet-500",
  done: "bg-emerald-500",
};

export default function Board({
  issues,
  today,
  onOpen,
  onMove,
  onCreate,
}: {
  issues: Issue[];
  today: string;
  onOpen: (id: string) => void;
  onMove: (id: string, status: Status) => void;
  onCreate: (status: Status) => void;
}) {
  const [over, setOver] = useState<Status | null>(null);

  return (
    <div className="grid min-h-[60vh] grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {STATUSES.map((col) => {
        const items = issues.filter((i) => i.status === col.id);
        return (
          <section
            key={col.id}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(col.id);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData("text/plain");
              if (id) onMove(id, col.id);
              setOver(null);
            }}
            className={`flex flex-col rounded-lg p-2 transition ${
              over === col.id
                ? "bg-blue-100 ring-2 ring-blue-400 ring-inset"
                : "bg-slate-100/90"
            }`}
          >
            <header className="flex items-center gap-2 px-2 pb-3 pt-1">
              <span className={`h-2 w-2 rounded-full ${COLUMN_ACCENT[col.id]}`} />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                {col.label}
              </h2>
              <span className="rounded-full bg-slate-200 px-2 text-xs font-semibold text-slate-600">
                {items.length}
              </span>
              {col.id === "done" && items.length > 0 && (
                <span className="ml-auto text-emerald-600" title="Done">
                  ✓
                </span>
              )}
            </header>

            <div className="flex flex-1 flex-col gap-2">
              {items.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  today={today}
                  onOpen={() => onOpen(issue.id)}
                />
              ))}
              {items.length === 0 && (
                <p className="rounded-md border-2 border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">
                  Drop issues here
                </p>
              )}
            </div>

            <button
              onClick={() => onCreate(col.id)}
              className="mt-2 flex items-center gap-1.5 rounded-md px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-200"
            >
              <PlusIcon /> Create issue
            </button>
          </section>
        );
      })}
    </div>
  );
}
