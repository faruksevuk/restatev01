"use client";

import { useState } from "react";
import { createViewing } from "@/app/(admin)/admin/(protected)/calendar/actions";
import { SubmitButton } from "./ActionButton";
import { ViewingRow } from "./ViewingRow";

const field =
  "rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none";

type Viewing = { id: string; scheduled_at: string; notes: string | null };

export function CalendarBoard({
  viewings,
  listings,
}: {
  viewings: Viewing[];
  listings: { id: string; title: string }[];
}) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const [selected, setSelected] = useState<number | null>(null);
  const pad = (n: number) => String(n).padStart(2, "0");

  const byDay = new Map<number, Viewing[]>();
  for (const v of viewings) {
    const d = new Date(v.scheduled_at);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const a = byDay.get(d.getDate()) ?? [];
      a.push(v);
      byDay.set(d.getDate(), a);
    }
  }

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-2xl border border-border bg-border">
        {weekdays.map((w) => (
          <div key={w} className="bg-card px-2 py-2 text-center text-xs text-muted">
            {w}
          </div>
        ))}
        {cells.map((d, i) => (
          <button
            key={i}
            type="button"
            disabled={!d}
            onClick={() => d && setSelected(d)}
            className={`min-h-24 bg-background p-2 text-start align-top ${d ? "transition hover:bg-card" : ""}`}
          >
            {d && (
              <>
                <span
                  className={
                    d === today
                      ? "rounded bg-accent px-1.5 py-0.5 text-xs text-background"
                      : "text-xs text-muted"
                  }
                >
                  {d}
                </span>
                <div className="mt-1 flex flex-col gap-1">
                  {(byDay.get(d) ?? []).map((e, j) => (
                    <div
                      key={j}
                      className="truncate rounded bg-accent/15 px-1.5 py-1 text-[11px] leading-tight text-accent"
                    >
                      {new Date(e.scheduled_at).toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      {(e.notes ?? "Viewing").replace(/^DEMO:\s*/, "")}
                    </div>
                  ))}
                </div>
              </>
            )}
          </button>
        ))}
      </div>

      {selected !== null && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/60 p-4 sm:items-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-border bg-card p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl">
                {new Date(year, month, selected).toLocaleDateString("en-US", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </h3>
              <button type="button" onClick={() => setSelected(null)} className="text-muted hover:text-accent">
                ✕
              </button>
            </div>
            <div className="mt-3">
              {(byDay.get(selected) ?? []).length === 0 ? (
                <p className="text-sm text-muted">No viewings yet.</p>
              ) : (
                (byDay.get(selected) ?? []).map((v) => (
                  <ViewingRow key={v.id} viewing={v} />
                ))
              )}
            </div>
            <form action={createViewing} className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
              <p className="text-sm font-medium">Add a viewing</p>
              <input
                type="datetime-local"
                name="scheduled_at"
                defaultValue={`${year}-${pad(month + 1)}-${pad(selected)}T12:00`}
                className={field}
              />
              <select name="listing_id" defaultValue="" className={field}>
                <option value="">— listing (optional) —</option>
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
              <input name="notes" placeholder="Notes (e.g. who is visiting)" className={field} />
              <SubmitButton className="self-start rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background hover:opacity-90">
                Add viewing
              </SubmitButton>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
