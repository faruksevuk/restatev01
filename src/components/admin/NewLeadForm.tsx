"use client";

import { useState } from "react";
import { createLead } from "@/app/(admin)/admin/(protected)/leads/actions";
import { SubmitButton } from "./ActionButton";

const field = "rounded-md border border-border bg-background px-3 py-2 text-sm";

export function NewLeadForm() {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition hover:opacity-90"
      >
        + New lead
      </button>
    );
  }

  return (
    <form
      action={createLead}
      className="flex w-full flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4"
    >
      <input name="name" required placeholder="Name" className={field} />
      <input name="email" placeholder="Email" className={field} />
      <input name="phone" placeholder="Phone" className={field} />
      <select name="intent" defaultValue="viewing" className={field} aria-label="Intent">
        <option value="viewing">viewing</option>
        <option value="consultation">consultation</option>
        <option value="listing_request">listing request</option>
      </select>
      <select name="status" defaultValue="new" className={field} aria-label="Status">
        {["new", "contacted", "scheduled", "won", "lost"].map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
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
