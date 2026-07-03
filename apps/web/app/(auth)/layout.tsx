import { Wordmark } from "@/components/brand";
import { TourFrame } from "@/components/tour-frame";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand / promise — deep-dark cinematic panel, hidden on mobile */}
      <aside
        className="relative hidden flex-col justify-between overflow-hidden p-10 text-[var(--color-dark-ink)] lg:flex"
        style={{ background: "var(--gradient-dark-hero)" }}
      >
        {/* Drifting lime mesh */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70 [animation:mesh-drift_16s_ease-in-out_infinite]"
          style={{ background: "var(--gradient-lime-mesh)" }}
        />
        <div className="relative z-10">
          <Wordmark onDark />
        </div>
        <div className="relative z-10 max-w-md space-y-7">
          <TourFrame caption="Telefonla çek — biz gezilebilir 3B tura dönüştürelim.">
            <p className="font-display text-2xl font-semibold text-[var(--color-dark-ink)]">
              Mekânı hissettir.
            </p>
          </TourFrame>
          <div>
            <p className="eyebrow mb-2 text-accent-dim">Emlak · 3B</p>
            <h2 className="font-display text-[2.5rem] font-bold leading-[1.05] tracking-tight text-[var(--color-dark-ink)]">
              İlanını rakiplerinden
              <br />
              ayıran tek şey.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-dark-muted)]">
              Alıcılar mülkü kendileri gezsin; sen daha az turla daha nitelikli
              talep al.
            </p>
          </div>
        </div>
        <p className="relative z-10 text-xs text-[var(--color-dark-muted)]">
          © {new Date().getFullYear()} emlak-platform
        </p>
      </aside>

      {/* Form column — tinted surface so the form card lifts off the page */}
      <main className="flex flex-col justify-center bg-surface-2 px-6 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Wordmark />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
