import { cn } from "@emlak/ui/cn";

/**
 * Signature framing for the 3D tour hero — a premium, cinematic dark bezel with
 * a glowing lime perspective grid, drifting mesh, a one-pass sheen, and a
 * pulsing "3B TUR" badge. Until the real splat viewer loads (M3) this is an
 * intentional branded placeholder, never presented as a working tour.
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
        "group relative aspect-[4/3] w-full overflow-hidden rounded-[30px] border border-[var(--color-dark-line)] bg-[var(--color-dark)] shadow-float",
        className,
      )}
    >
      {/* Dark hero gradient */}
      <div
        className="absolute inset-0"
        style={{ backgroundImage: "var(--gradient-dark-hero)" }}
      />
      {/* Drifting lime mesh */}
      <div
        className="absolute inset-0 opacity-80 [animation:mesh-drift_16s_ease-in-out_infinite]"
        style={{ backgroundImage: "var(--gradient-lime-mesh)" }}
      />
      {/* Glowing lime perspective grid (floor) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(132,214,38,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(132,214,38,0.16) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(120% 80% at 50% 120%, black, transparent 72%)",
          WebkitMaskImage: "radial-gradient(120% 80% at 50% 120%, black, transparent 72%)",
          transform: "perspective(620px) rotateX(54deg) scale(1.7)",
          transformOrigin: "center 92%",
        }}
      />

      {/* One-pass sheen on mount */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-y-0 -left-1/3 w-1/3 [animation:sheen_1.4s_ease-out_0.3s_1]"
          style={{ backgroundImage: "var(--gradient-sheen)" }}
        />
      </div>

      {/* Accent hairline inset */}
      <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-accent/25" />

      {/* Corner ticks */}
      {[
        "left-3 top-3 border-l border-t",
        "right-3 top-3 border-r border-t",
        "left-3 bottom-3 border-b border-l",
        "right-3 bottom-3 border-b border-r",
      ].map((pos) => (
        <span key={pos} className={cn("absolute h-4 w-4 border-accent/70", pos)} />
      ))}

      {/* Badge */}
      <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-black/40 px-2.5 py-1 backdrop-blur">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
          {label}
        </span>
      </div>

      <div className="absolute inset-0 grid place-items-center p-6 text-center text-[var(--color-dark-ink)]">
        {children}
      </div>

      {caption ? (
        <p className="absolute bottom-4 left-0 right-0 text-center text-xs text-[var(--color-dark-muted)]">
          {caption}
        </p>
      ) : null}
    </div>
  );
}
