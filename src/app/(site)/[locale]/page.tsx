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
  const t = await getTranslations({ locale: locale as "tr" | "en" | "ar" | "ru", namespace: "home" });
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
      <section className="relative">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/demo/hero.svg" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-background/30" />
        </div>
        <div className="relative mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-center gap-6 px-6 py-24">
          <p className="text-sm uppercase tracking-[0.3em] text-accent">
            {t("home.heroKicker")}
          </p>
          <h1 className="max-w-3xl text-5xl leading-[1.05] sm:text-6xl">
            {t("home.heroTitle")}
          </h1>
          <p className="max-w-xl text-lg text-muted">{t("home.heroSubtitle")}</p>
          <div className="mt-2 flex flex-wrap gap-4">
            <Link
              href="/listings"
              className="rounded-full bg-accent px-6 py-3 font-medium text-background transition hover:opacity-90"
            >
              {t("home.ctaListings")}
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-border px-6 py-3 transition hover:border-accent hover:text-accent"
            >
              {t("home.ctaContact")}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-accent">
              {t("home.featuredKicker")}
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl">{t("home.featuredTitle")}</h2>
          </div>
          <Link
            href="/listings"
            className="hidden text-sm text-muted transition hover:text-accent sm:block"
          >
            {t("home.ctaListings")} →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l, i) => (
            <Reveal key={l.id} delay={i * 0.08}>
              <ListingCard listing={l} locale={locale} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-3">
          {valueProps.map((k, i) => (
            <Reveal key={k} delay={i * 0.1} className="flex flex-col gap-3">
              <div className="h-px w-10 bg-accent" />
              <h3 className="text-xl">
                {t(`home.valueProps.${k}.title` as "home.valueProps.tours.title")}
              </h3>
              <p className="text-sm text-muted">
                {t(`home.valueProps.${k}.desc` as "home.valueProps.tours.desc")}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h2 className="mx-auto max-w-2xl text-3xl sm:text-4xl">
          {t("home.aboutTitle")}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted">{t("home.aboutBody")}</p>
        <Link
          href="/contact"
          className="mt-8 inline-block rounded-full bg-accent px-6 py-3 font-medium text-background transition hover:opacity-90"
        >
          {t("home.ctaContact")}
        </Link>
      </section>
    </>
  );
}
