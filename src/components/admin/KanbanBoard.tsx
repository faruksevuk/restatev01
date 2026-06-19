"use client";

import { startTransition, useOptimistic, useState } from "react";
import { moveLead, deleteLead } from "@/app/(admin)/admin/(protected)/leads/actions";
import { ConfirmButton } from "./ActionButton";
import { intentLabel } from "./ui";

type Lead = {
  id: string;
  name: string;
  message: string | null;
  status: string;
  intent: string;
  locale: string | null;
  done_at: string | null;
};

const COLUMNS = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "scheduled", label: "Scheduled" },
  { key: "done", label: "Done" },
];

export function KanbanBoard({ leads }: { leads: Lead[] }) {
  const [optimistic, setOptimistic] = useOptimistic(
    leads,
    (state, m: { id: string; status: string }) =>
      state.map((l) =>
        l.id === m.id
          ? {
              ...l,
              status: m.status,
              done_at: m.status === "done" ? (l.done_at ?? "pending") : null,
            }
          : l,
      ),
  );
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);

  function onDrop(status: string) {
    const id = dragId;
    setDragId(null);
    setOver(null);
    if (!id) return;
    const lead = leads.find((l) => l.id === id);
    if (!lead || lead.status === status) return;
    startTransition(async () => {
      setOptimistic({ id, status });
      const fd = new FormData();
      fd.set("status", status);
      await moveLead(id, fd);
    });
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((col) => {
        const items = optimistic.filter((l) => l.status === col.key);
        return (
          <div
            key={col.key}
            onDragOver={(e) => {
              e.preventDefault();
              if (over !== col.key) setOver(col.key);
            }}
            onDrop={() => onDrop(col.key)}
            className={`flex min-h-32 flex-col gap-3 rounded-2xl border p-3 transition ${
              over === col.key ? "border-accent bg-accent/5" : "border-border bg-card/40"
            }`}
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-medium">{col.label}</span>
              <span className="text-xs text-muted">{items.length}</span>
            </div>
            {items.map((l) => {
              const done = l.status === "done";
              return (
                <div
                  key={l.id}
                  draggable
                  onDragStart={() => setDragId(l.id)}
                  onDragEnd={() => {
                    setDragId(null);
                    setOver(null);
                  }}
                  className={`cursor-grab rounded-xl border border-border bg-background active:cursor-grabbing ${
                    done ? "p-2 opacity-70" : "p-3"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm font-medium ${done ? "line-through" : ""}`}>
                      {l.name}
                    </p>
                    <span className="text-xs uppercase text-muted">{l.locale}</span>
                  </div>
                  {!done && (
                    <>
                      <p className="mt-1 text-xs text-accent">{intentLabel(l.intent)}</p>
                      {l.message && (
                        <p className="mt-2 line-clamp-2 text-xs text-muted">{l.message}</p>
                      )}
                    </>
                  )}
                  {done && l.done_at && (
                    <p className="mt-1 text-[10px] text-muted">auto-removes within 24h</p>
                  )}
                  <form action={deleteLead.bind(null, l.id)} className="mt-2 flex justify-end">
                    <ConfirmButton confirm="Delete this lead?" className="text-xs text-rose-600 hover:underline">
                      Delete
                    </ConfirmButton>
                  </form>
                </div>
              );
            })}
            {items.length === 0 && (
              <p className="px-1 py-6 text-center text-xs text-muted">Drop here</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
