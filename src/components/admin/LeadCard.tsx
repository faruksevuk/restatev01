"use client";

import { moveLead, deleteLead } from "@/app/(admin)/admin/(protected)/leads/actions";
import { ConfirmButton } from "./ActionButton";
import { intentLabel } from "./ui";

const STATUSES = ["new", "contacted", "scheduled", "won", "lost"];

export type KanbanLead = {
  id: string;
  name: string;
  message: string | null;
  status: string;
  intent: string;
  locale: string | null;
};

export function LeadCard({ lead }: { lead: KanbanLead }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{lead.name}</p>
        <span className="text-xs uppercase text-muted">{lead.locale}</span>
      </div>
      <p className="mt-1 text-xs text-accent">{intentLabel(lead.intent)}</p>
      {lead.message && (
        <p className="mt-2 line-clamp-2 text-xs text-muted">{lead.message}</p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2">
        <form action={moveLead.bind(null, lead.id)}>
          <select
            name="status"
            defaultValue={lead.status}
            onChange={(e) => e.currentTarget.form?.requestSubmit()}
            className="rounded border border-border bg-card px-1.5 py-1 text-xs"
            aria-label="Move lead"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </form>
        <form action={deleteLead.bind(null, lead.id)}>
          <ConfirmButton confirm="Delete this lead?" className="text-xs text-rose-600 hover:underline">
            Delete
          </ConfirmButton>
        </form>
      </div>
    </div>
  );
}
