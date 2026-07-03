import Link from "next/link";
import { ArrowRight, Camera, Cpu, Share2, Sparkles } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/motion/site-header";
import { Reveal, RevealItem } from "@/components/motion/reveal";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { CountUp } from "@/components/motion/count-up";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { GradientHero } from "@/components/motion/gradient-hero";
import { HeroVisual } from "@/components/marketing/hero-visual";
import { BrowserFrame } from "@/components/marketing/device-frame";
import { FeatureShowcase } from "@/components/marketing/feature-showcase";

const steps = [
  { icon: Camera, title: "Çek", body: "Telefonunla mekânı yavaşça gez; rehber sana yol gösterir. Videoyu tek dokunuşla yükle." },
  { icon: Cpu, title: "Dönüştür", body: "Sistem videoyu otomatik olarak fotogerçekçi, gezilebilir bir 3B tura çevirir." },
  { icon: Share2, title: "Paylaş", body: "SEO'lu ilan sayfan hazır: WhatsApp'ta paylaş, Sahibinden ilanına göm, vitrinine ekle." },
];

const stats = [
  { to: 10, suffix: " dk", label: "İçinde yayına al" },
  { to: 3, suffix: "B", label: "Otomatik gezilebilir tur" },
  { to: 100, suffix: "%", label: "Mobil uyumlu" },
];

export default function Home() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      <SiteHeader>
        <Wordmark />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/search">
            <Button variant="ghost" size="sm">Keşfet</Button>
          </Link>
          <Link href="/login">
            <Button variant="ghost" size="sm">Giriş</Button>
          </Link>
          <Link href="/register">
            <Button size="sm">Başla</Button>
          </Link>
        </nav>
      </SiteHeader>

      <main className="mx-auto max-w-6xl px-6">
        {/* Hero — product-forward: huge promise + the real dashboard in a frame */}
        <section className="relative pb-10 pt-14 lg:pt-20">
          <GradientHero />
          <div className="relative mx-auto max-w-3xl text-center">
            <Reveal>
              <p className="eyebrow mb-4 inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> Emlak · Telefonla 3B tur
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="font-display text-[clamp(2.5rem,6.5vw,4.75rem)] font-bold leading-[1.04] tracking-[-0.03em] text-ink">
                Telefon videosunu{" "}
                <span className="box-decoration-clone rounded-xl bg-ink px-3 py-1 text-accent [-webkit-box-decoration-break:clone]">
                  gezilebilir 3B tura
                </span>{" "}
                dönüştür.
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted">
                Alıcılar mülkü kendileri gezsin. Rehberli çekim, otomatik 3B tur,
                SEO&apos;lu ilan sayfası, markalı vitrin ve WhatsApp paylaşımı — hepsi tek panelde.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <MagneticButton>
                  <Link href="/register">
                    <Button size="xl">
                      Ücretsiz başla <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </MagneticButton>
                <Link href="/search">
                  <Button variant="outline" size="xl">İlanları keşfet</Button>
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="relative mx-auto mt-12 max-w-4xl lg:mt-16">
            <HeroVisual>
              <BrowserFrame
                src="/screens/dashboard.webp"
                alt="emlak 3B panel — ilanlar, turlar ve talepler tek ekranda"
                width={1280}
                height={800}
                priority
              />
            </HeroVisual>
          </div>
        </section>

        {/* Stat strip */}
        <StaggerGroup className="grid grid-cols-3 gap-4 border-y border-line py-8">
          {stats.map((s) => (
            <RevealItem key={s.label} className="text-center">
              <p className="font-display text-4xl font-bold tabular-nums text-ink sm:text-5xl">
                <CountUp to={s.to} />
                {s.suffix}
              </p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </RevealItem>
          ))}
        </StaggerGroup>

        {/* Feature showcase — every function, visible */}
        <FeatureShowcase />

        {/* Three-step */}
        <section className="border-t border-line py-16 sm:py-24">
          <Reveal className="mb-10 max-w-xl">
            <p className="eyebrow mb-3">Nasıl çalışır</p>
            <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold tracking-[-0.02em] text-ink">
              Üç adımda gezilebilir bir tur.
            </h2>
          </Reveal>
          <StaggerGroup className="grid gap-4 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, body }, i) => (
              <RevealItem
                key={title}
                className="group rounded-[22px] border border-line bg-surface p-7 shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-lime-200 hover:shadow-lift"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime-100 text-lime-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-sm font-bold text-faint">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
              </RevealItem>
            ))}
          </StaggerGroup>
        </section>

        {/* Dark forest CTA band */}
        <Reveal>
          <section className="relative mb-20 overflow-hidden rounded-[30px] border border-[var(--color-dark-line)] bg-[var(--color-dark)] px-8 py-16 text-center sm:py-20">
            <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "var(--gradient-lime-mesh)" }} />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-[clamp(1.75rem,4vw,3rem)] font-bold tracking-[-0.02em] text-[var(--color-dark-ink)]">
                İlk 3B turlu ilanını bugün yayınla.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-[var(--color-dark-muted)]">
                Dakikalar içinde kur; rakiplerinden ayrış.
              </p>
              <div className="mt-8 flex justify-center">
                <MagneticButton>
                  <Link href="/register">
                    <Button size="xl">
                      Hemen başla <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </MagneticButton>
              </div>
            </div>
          </section>
        </Reveal>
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
