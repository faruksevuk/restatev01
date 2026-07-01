import Link from "next/link";
import { ArrowRight, Camera, Cpu, Share2 } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { TourFrame } from "@/components/tour-frame";

export default function Home() {
  return (
    <div className="min-h-dvh">
      <header className="px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Wordmark />
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link href="/search">
              <Button variant="ghost" size="sm">
                Keşfet
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Giriş
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Başla</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* Hero — the 3D tour is the unmistakable hero */}
        <section className="grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <p className="eyebrow mb-4">Emlak · Telefonla 3B tur</p>
            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Telefon videosunu
              <br />
              <span className="text-accent">gezilebilir 3B tura</span>
              <br />
              dönüştür.
            </h1>
            <p className="mt-5 max-w-lg text-base text-muted sm:text-lg">
              Alıcılar mülkü kendileri gezsin. Her ilana özel, paylaşılabilir ve
              yerleştirilebilir bir 3B tur — otomatik, sunucu tarafında üretilir.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register">
                <Button size="lg">
                  Ücretsiz başla
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg">
                  Panele giriş
                </Button>
              </Link>
            </div>
          </div>

          <TourFrame className="aspect-[4/3] lg:aspect-square" caption="Telefonla çek — biz 3B tura dönüştürelim.">
            <p className="font-display text-2xl font-semibold text-ink/80">
              Mekânı hissettir.
            </p>
          </TourFrame>
        </section>

        {/* Three-step promise */}
        <section className="grid gap-4 border-t border-line py-12 sm:grid-cols-3">
          {[
            {
              icon: Camera,
              title: "Çek",
              body: "Telefonunla mekânı yavaşça ve düzgün gez, videoyu yükle.",
            },
            {
              icon: Cpu,
              title: "Dönüştür",
              body: "Sistem videoyu otomatik olarak fotogerçekçi bir 3B tura çevirir.",
            },
            {
              icon: Share2,
              title: "Paylaş",
              body: "SEO uyumlu ilan sayfası oluştur, her yere paylaş veya göm.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-line bg-surface p-6 shadow-soft"
            >
              <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-muted">{body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-line px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-faint sm:flex-row">
          <Wordmark />
          <p>© {new Date().getFullYear()} emlak-platform · Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  );
}
