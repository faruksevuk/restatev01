"use client";

import { useState } from "react";
import { createViewing } from "@/app/(admin)/admin/(protected)/calendar/actions";
import { SubmitButton } from "./ActionButton";

const field = "rounded-md border border-border bg-background px-3 py-2 text-sm";

export function NewViewingForm({
  listings,
}: {
  listings: { id: string; title: string }[];
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition hover:opacity-90"
      >
        + New viewing
      </button>
    );
  }

  return (
    <form
      action={createViewing}
      className="flex w-full flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4"
    >
      <input name="scheduled_at" type="datetime-local" required className={field} />
      <select name="listing_id" defaultValue="" className={field} aria-label="Listing">
        <option value="">— listing —</option>
        {listings.map((l) => (
          <option key={l.id} value={l.id}>{l.title}</option>
        ))}
      </select>
      <input
        name="notes"
        placeholder="Notes (e.g. who is visiting)"
        className={`${field} min-w-[220px] flex-1`}
      />
      <SubmitButton className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background hover:opacity-90">
        Add
      </SubmitButton>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="text-sm text-muted hover:text-accent"
      >
        Cancel
      </button>
    </form>
  );
}
