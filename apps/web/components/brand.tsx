import Link from "next/link";
import { cn } from "@emlak/ui/cn";

/**
 * Wordmark. The final brand name is an open question (PRD §15), so this is a
 * deliberately swappable placeholder: a gold monogram + descriptive wordmark.
 */
export function Wordmark({
  className,
  href = "/",
  onDark = false,
}: {
  className?: string;
  href?: string;
  /** Flip the wordmark text to light ink for placement on dark surfaces. */
  onDark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Ana sayfa"
    >
      <span className="relative grid h-8 w-8 place-items-center rounded-lg border border-accent/40 bg-accent/10 font-display text-[15px] font-semibold text-accent">
        e
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      <span className="flex items-baseline gap-1.5">
        <span
          className={cn(
            "font-display text-lg font-semibold tracking-tight",
            onDark ? "text-[var(--color-dark-ink)]" : "text-ink",
          )}
        >
          emlak
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
          3B
        </span>
      </span>
    </Link>
  );
}
