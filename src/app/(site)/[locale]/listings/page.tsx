import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getPublishedListings } from "@/lib/listings";
import type { Metadata } from "next";
import { ListingCard } from "@/components/listings/ListingCard";
import { FilterBar } from "@/components/listings/FilterBar";
import { Reveal } from "@/components/motion/Reveal";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as "tr" | "en" | "ar" | "ru", namespace: "listings" });
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: alternates(locale, "/listings"),
  };
}

export default async function ListingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    type?: string;
    txn?: string;
    city?: string;
    maxPrice?: string;
  }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const { type, txn, city, maxPrice } = await searchParams;
  const t = await getTranslations();

  let listings = await getPublishedListings(locale);
  const cities = [
    ...new Set(listings.map((l) => l.city).filter(Boolean)),
  ] as string[];
  if (type) listings = listings.filter((l) => l.property_type === type);
  if (txn) listings = listings.filter((l) => l.transaction_type === txn);
  if (city) listings = listings.filter((l) => l.city === city);
  if (maxPrice) {
    const max = Number(maxPrice);
    listings = listings.filter((l) => l.price != null && l.price <= max);
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <span className="eyebrow">{t("listings.kicker")}</span>
      <h1 className="mt-3 text-5xl sm:text-6xl">{t("listings.title")}</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">{t("listings.subtitle")}</p>

      <div className="mt-10 flex flex-col gap-4 border-y border-border py-5 sm:flex-row sm:items-center sm:justify-between">
        <FilterBar cities={cities} />
        <p className="text-sm uppercase tracking-[0.1em] text-muted">
          {t("listings.count", { count: listings.length })}
        </p>
      </div>

      {listings.length === 0 ? (
        <p className="py-28 text-center text-muted">{t("listings.empty")}</p>
      ) : (
        <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l, i) => (
            <Reveal key={l.id} delay={i * 0.06}>
              <ListingCard listing={l} locale={locale} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
