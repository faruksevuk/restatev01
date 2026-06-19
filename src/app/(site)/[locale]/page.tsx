import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getPublishedListings } from "@/lib/listings";
import { ListingCard } from "@/components/listings/ListingCard";
import { Reveal } from "@/components/motion/Reveal";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as "tr" | "en" | "ar" | "ru",
    namespace: "home",
  });
  return {
    title: t("heroTitle"),
    description: t("heroSubtitle"),
    alternates: alternates(locale, "/"),
    openGraph: {
      title: t("heroTitle"),
      description: t("heroSubtitle"),
      images: ["/demo/hero.svg"],
      type: "website",
    },
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const listings = (await getPublishedListings(locale)).slice(0, 3);
  const valueProps = ["tours", "flyover", "languages"] as const;

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-10 lg:py-24">
        <div className="flex flex-col gap-7">
          <span className="eyebrow">{t("home.heroKicker")}</span>
          <h1 className="text-balance text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[1.03]">
            {t("home.heroTitle")}
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-muted">
            {t("home.heroSubtitle")}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href="/listings"
              className="rounded-full bg-accent px-7 py-3.5 text-sm font-medium uppercase tracking-[0.1em] text-background transition-colors hover:bg-foreground"
            >
              {t("home.ctaListings")}
            </Link>
            <Link
              href="/contact"
              className="text-sm uppercase tracking-[0.1em] underline decoration-border decoration-1 underline-offset-4 transition-colors hover:decoration-accent"
            >
              {t("home.ctaContact")}
            </Link>
          </div>
        </div>
        <div className="relative aspect-[5/6] overflow-hidden rounded-sm border border-border bg-card lg:aspect-[4/5]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/demo/hero.svg" alt="" className="h-full w-full object-cover" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="flex items-end justify-between gap-6 border-b border-border pb-6">
          <div>
            <span className="eyebrow">{t("home.featuredKicker")}</span>
            <h2 className="mt-3 text-4xl sm:text-[2.75rem]">
              {t("home.featuredTitle")}
            </h2>
          </div>
          <Link
            href="/listings"
            className="hidden text-sm uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent sm:block"
          >
            {t("home.ctaListings")}
          </Link>
        </div>
        <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l, i) => (
            <Reveal key={l.id} delay={i * 0.08}>
              <ListingCard listing={l} locale={locale} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-12 px-6 py-20 sm:grid-cols-3 lg:px-10">
          {valueProps.map((k, i) => (
            <Reveal key={k} delay={i * 0.1} className="flex flex-col gap-4">
              <div className="h-px w-12 bg-accent" />
              <h3 className="font-display text-2xl leading-snug">
                {t(`home.valueProps.${k}.title` as "home.valueProps.tours.title")}
              </h3>
              <p className="leading-relaxed text-muted">
                {t(`home.valueProps.${k}.desc` as "home.valueProps.tours.desc")}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-24 text-center lg:py-28">
        <h2 className="text-balance text-4xl sm:text-5xl">{t("home.aboutTitle")}</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
          {t("home.aboutBody")}
        </p>
        <Link
          href="/contact"
          className="mt-9 inline-block rounded-full bg-accent px-8 py-4 text-sm font-medium uppercase tracking-[0.1em] text-background transition-colors hover:bg-foreground"
        >
          {t("home.ctaContact")}
        </Link>
      </section>
    </>
  );
}
