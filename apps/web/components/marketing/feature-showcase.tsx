import Link from "next/link";
import {
  Video,
  Globe,
  UserRound,
  MessageCircle,
  Inbox,
  BarChart3,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { BrowserFrame, PhoneFrame } from "./device-frame";

type Feature = {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  shot: { src: string; alt: string; kind: "browser" | "phone"; width: number; height: number };
  href?: { label: string; to: string };
};

/**
 * "Functions must be visible": every core capability shown with a REAL product
 * screenshot in a device frame, alternating sides, revealed on scroll.
 */
const FEATURES: Feature[] = [
  {
    icon: Video,
    eyebrow: "3B Çekim",
    title: "Telefonla çek, gerisi otomatik.",
    body: "Rehberli çekim akışı sana ne yapıp ne yapmayacağını adım adım gösterir; videoyu yüklersin, sistem gezilebilir 3B tura dönüştürür.",
    bullets: ["Yap / Yapma çekim rehberi", "Gerçek yükleme çubuğu", "Canlı işleme durumu"],
    shot: { src: "/screens/capture.webp", alt: "Rehberli 3B çekim akışı", kind: "phone", width: 390, height: 780 },
  },
  {
    icon: Globe,
    eyebrow: "İlan sayfası",
    title: "Paylaşmaya hazır, SEO'lu ilan sayfası.",
    body: "Her ilan; fotoğraflar, harita, fiyat ve 3B turuyla arama motorlarına hazır, premium bir sayfada yayınlanır. Sahibinden ilanına da gömebilirsin.",
    bullets: ["Google'a hazır (SEO + şema)", "WhatsApp'tan tek dokunuş iletişim", "Her siteye gömülebilir tur"],
    shot: { src: "/screens/listing.webp", alt: "Premium ilan sayfası", kind: "browser", width: 1280, height: 800 },
    href: { label: "Örnek ilanı gör", to: "/p/deniz-manzarali-3-1-kadikoy" },
  },
  {
    icon: UserRound,
    eyebrow: "Vitrin",
    title: "Kendi markanla vitrin sayfan.",
    body: "Logo, marka rengi, uzmanlık bölgelerin ve belgelerinle güven veren kişisel bir mikrosite — Instagram biyografine koyacağın tek link.",
    bullets: ["Marka rengine bürünen sayfa", "MYK / Yetki belgesi rozetleri", "Tüm ilanların tek yerde"],
    shot: { src: "/screens/agent.webp", alt: "Danışman vitrin sayfası", kind: "phone", width: 390, height: 780 },
    href: { label: "Örnek vitrini gör", to: "/a/agent-a" },
  },
  {
    icon: MessageCircle,
    eyebrow: "Paylaşım",
    title: "WhatsApp'ta profesyonel görün.",
    body: "Paylaştığın her link, senin markanla hazırlanmış bir kartla açılır. Alıcı daha tıklamadan premium hisseder.",
    bullets: ["Markalı paylaşım kartları", "WhatsApp'a hazır mesajlar", "Instagram'da öne çıkan önizleme"],
    shot: { src: "/screens/share-card.webp", alt: "Markalı paylaşım kartı", kind: "browser", width: 1200, height: 630 },
  },
  {
    icon: Inbox,
    eyebrow: "Talepler",
    title: "Talepler doğrudan paneline düşer.",
    body: "İlan sayfandaki KVKK onaylı formdan gelen her alıcı talebi anında panelinde — telefon numarasıyla, aramaya hazır.",
    bullets: ["KVKK uyumlu talep formu", "Tek listede tüm talepler", "İlan bazında takip"],
    shot: { src: "/screens/leads.webp", alt: "Talep kutusu", kind: "browser", width: 1280, height: 800 },
  },
  {
    icon: BarChart3,
    eyebrow: "Analitik",
    title: "Neyin işe yaradığını gör.",
    body: "Görüntülenme, tur açılışı, talep ve dönüşüm — ilan bazında, gün gün. Pazarlamanı veriyle yönet.",
    bullets: ["İlan bazlı performans", "Dönüşüm oranı", "14 günlük trend"],
    shot: { src: "/screens/analytics.webp", alt: "Analitik paneli", kind: "browser", width: 1280, height: 800 },
  },
];

export function FeatureShowcase() {
  return (
    <section className="space-y-20 py-16 sm:space-y-28 sm:py-24">
      <Reveal className="max-w-2xl">
        <p className="eyebrow mb-3">Neler var</p>
        <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold tracking-[-0.02em] text-ink">
          Bir danışmanın ihtiyacı olan her şey — tek yerde.
        </h2>
      </Reveal>

      {FEATURES.map((f, i) => {
        const Icon = f.icon;
        const flip = i % 2 === 1;
        return (
          <div
            key={f.title}
            className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
          >
            <Reveal className={flip ? "lg:order-2" : ""}>
              <span className="inline-flex items-center gap-2 rounded-full bg-lime-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-lime-700">
                <Icon className="h-3.5 w-3.5" /> {f.eyebrow}
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {f.title}
              </h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                {f.body}
              </p>
              <ul className="mt-5 space-y-2">
                {f.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm text-ink">
                    <span className="mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-accent text-[10px] font-bold text-on-accent">
                      ✓
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
              {f.href ? (
                <Link
                  href={f.href.to}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-lime-700 hover:text-accent-strong"
                >
                  {f.href.label} <ArrowRight className="h-4 w-4" />
                </Link>
              ) : null}
            </Reveal>

            <Reveal delay={0.08} className={flip ? "lg:order-1" : ""}>
              {f.shot.kind === "browser" ? (
                <BrowserFrame
                  src={f.shot.src}
                  alt={f.shot.alt}
                  width={f.shot.width}
                  height={f.shot.height}
                />
              ) : (
                <PhoneFrame
                  src={f.shot.src}
                  alt={f.shot.alt}
                  width={f.shot.width}
                  height={f.shot.height}
                  className="max-w-[260px] sm:max-w-[280px]"
                />
              )}
            </Reveal>
          </div>
        );
      })}
    </section>
  );
}
