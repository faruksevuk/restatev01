import { cn } from "@emlak/ui/cn";

/**
 * Signature framing for the 3D tour hero. Until a real splat viewer loads
 * (M3), this renders an intentional branded placeholder — a framed, dimensional
 * panel with the accent hairline, corner ticks and a "3B TUR" badge. It is a
 * design element, never presented as a working tour.
 */
export function TourFrame({
  className,
  label = "3B TUR",
  caption,
  children,
}: {
  className?: string;
  label?: string;
  caption?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-card",
        className,
      )}
    >
      {/* Depth: layered radial + perspective grid to suggest a walkable space */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_-10%,rgba(95,132,113,0.16),transparent_62%)]" />
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(33,30,25,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(33,30,25,0.10) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
          maskImage:
            "radial-gradient(120% 80% at 50% 120%, black, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(120% 80% at 50% 120%, black, transparent 75%)",
          transform: "perspective(600px) rotateX(52deg) scale(1.6)",
          transformOrigin: "center 90%",
        }}
      />

      {/* Accent hairline inset */}
      <div className="pointer-events-none absolute inset-3 rounded-xl border border-accent/25" />

      {/* Corner ticks */}
      {[
        "left-3 top-3 border-l border-t",
        "right-3 top-3 border-r border-t",
        "left-3 bottom-3 border-b border-l",
        "right-3 bottom-3 border-b border-r",
      ].map((pos) => (
        <span
          key={pos}
          className={cn("absolute h-4 w-4 border-accent/70", pos)}
        />
      ))}

      {/* Badge */}
      <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-base/60 px-2.5 py-1 backdrop-blur">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
          {label}
        </span>
      </div>

      <div className="absolute inset-0 grid place-items-center p-6 text-center">
        {children}
      </div>

      {caption ? (
        <p className="absolute bottom-4 left-0 right-0 text-center text-xs text-faint">
          {caption}
        </p>
      ) : null}
    </div>
  );
}
