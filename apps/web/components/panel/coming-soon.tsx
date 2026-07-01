import type { LucideIcon } from "lucide-react";

/**
 * Honest "planned" shell for panel sections whose functionality lands in a
 * later milestone. Clearly labelled — never dressed up as working.
 */
export function ComingSoon({
  icon: Icon,
  title,
  description,
  milestone,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  milestone: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/30 px-6 py-20 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-surface text-accent">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>
      <span className="mt-5 rounded-full border border-line px-3 py-1 text-xs font-medium text-faint">
        Planlanan: {milestone}
      </span>
    </div>
  );
}
