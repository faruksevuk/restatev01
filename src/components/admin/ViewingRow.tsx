"use client";

import { useState } from "react";
import {
  updateViewing,
  deleteViewing,
} from "@/app/(admin)/admin/(protected)/calendar/actions";
import { SubmitButton, ConfirmButton } from "./ActionButton";

const field = "rounded-md border border-border bg-background px-2 py-1.5 text-sm";

export function ViewingRow({
  viewing,
}: {
  viewing: { id: string; scheduled_at: string; notes: string | null };
}) {
  const [editing, setEditing] = useState(false);
  const d = new Date(viewing.scheduled_at);
  const pad = (n: number) => String(n).padStart(2, "0");
  const dtLocal = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const when = d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

  if (editing) {
    return (
      <form
        action={updateViewing.bind(null, viewing.id)}
        className="flex flex-wrap items-center gap-2 border-t border-border py-3"
      >
        <input name="scheduled_at" type="datetime-local" defaultValue={dtLocal} className={field} />
        <input name="notes" defaultValue={viewing.notes ?? ""} className={`${field} min-w-[200px] flex-1`} />
        <SubmitButton className="rounded bg-accent px-3 py-1.5 text-xs text-background">Save</SubmitButton>
        <button type="button" onClick={() => setEditing(false)} className="text-xs text-muted">
          Cancel
        </button>
      </form>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 border-t border-border py-3">
      <div className="min-w-0">
        <p className="truncate text-sm">{viewing.notes ?? "Viewing"}</p>
        <p className="text-xs text-muted">{when}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button onClick={() => setEditing(true)} className="text-xs text-accent hover:underline">
          Edit
        </button>
        <form action={deleteViewing.bind(null, viewing.id)}>
          <ConfirmButton confirm="Delete this viewing?" className="text-xs text-rose-600 hover:underline">
            Delete
          </ConfirmButton>
        </form>
      </div>
    </div>
  );
}
