export function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: number | string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-display text-4xl text-accent">{value}</p>
      {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
    </div>
  );
}

export function MockBadge({ note }: { note?: string }) {
  return (
    <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs text-accent">
      {note ?? "Demo mock · wired in phase 2"}
    </span>
  );
}

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/15 text-blue-300",
  contacted: "bg-amber-500/15 text-amber-300",
  scheduled: "bg-violet-500/15 text-violet-300",
  won: "bg-emerald-500/15 text-emerald-300",
  lost: "bg-rose-500/15 text-rose-300",
  published: "bg-emerald-500/15 text-emerald-300",
  draft: "bg-zinc-500/15 text-zinc-300",
  sold: "bg-rose-500/15 text-rose-300",
  reserved: "bg-amber-500/15 text-amber-300",
};

export function Badge({ value }: { value: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs capitalize ${
        STATUS_COLORS[value] ?? "bg-foreground/10 text-foreground/70"
      }`}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}

export function intentLabel(intent: string): string {
  return (
    {
      viewing: "Viewing",
      consultation: "Consultation",
      listing_request: "Listing request",
    }[intent] ?? intent
  );
}
