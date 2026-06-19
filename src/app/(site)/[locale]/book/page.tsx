import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { alternates } from "@/lib/seo";
import { getBusyIntervals } from "@/lib/booking";
import { getPublishedListings } from "@/lib/listings";
import { bookableDates, istanbulToday } from "@/lib/scheduling";
import { BookingFlow } from "@/components/booking/BookingFlow";

// Availability and the visible date range depend on "now" and the live
// calendar, so this page must render per request (never prerendered at build).
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as "tr" | "en" | "ar" | "ru",
    namespace: "booking",
  });
  return { title: t("title"), alternates: alternates(locale, "/book") };
}

export default async function BookPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({
    locale: locale as "tr" | "en" | "ar" | "ru",
    namespace: "booking",
  });

  const [busy, listings] = await Promise.all([
    getBusyIntervals(),
    getPublishedListings(locale),
  ]);
  const dates = bookableDates(istanbulToday(new Date()), 14);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
      <header className="mb-10">
        <p className="eyebrow">{t("navLabel")}</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{t("title")}</h1>
        <p className="mt-3 max-w-xl text-muted">{t("lead")}</p>
      </header>
      <BookingFlow
        busy={busy}
        dates={dates}
        listings={listings.map((l) => ({ id: l.id, title: l.title ?? l.slug }))}
      />
    </div>
  );
}
