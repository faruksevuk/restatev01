import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
    <Card className="relative items-center gap-0 overflow-hidden px-6 py-20 text-center shadow-card">
      {/* Ambient lime glow behind the icon */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-lime-100/70 blur-3xl"
      />
      <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-lime-100 text-lime-700 shadow-soft motion-safe:[animation:float-y_6s_ease-in-out_infinite]">
        <Icon className="h-6 w-6" />
      </span>
      <Badge className="mt-6">Yakında</Badge>
      <h3 className="mt-3 font-display text-xl font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      <span className="mt-6 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-faint">
        Planlanan: {milestone}
      </span>
    </Card>
  );
}
