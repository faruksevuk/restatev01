import { Wordmark } from "@/components/brand";
import { TourFrame } from "@/components/tour-frame";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand / promise — hidden on mobile to keep the form first */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-surface/40 p-10 lg:flex">
        <Wordmark />
        <div className="max-w-md space-y-6">
          <TourFrame caption="Telefonla çek — biz gezilebilir 3B tura dönüştürelim.">
            <p className="font-display text-2xl font-semibold text-ink/90">
              Mekânı hissettir.
            </p>
          </TourFrame>
          <div>
            <p className="eyebrow mb-2">Emlak · 3B</p>
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink">
              İlanını rakiplerinden
              <br />
              ayıran tek şey.
            </h2>
            <p className="mt-3 text-sm text-muted">
              Alıcılar mülkü kendileri gezsin; sen daha az turla daha nitelikli
              talep al.
            </p>
          </div>
        </div>
        <p className="text-xs text-faint">
          © {new Date().getFullYear()} emlak-platform
        </p>
      </aside>

      {/* Form column */}
      <main className="flex flex-col justify-center px-6 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Wordmark />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
