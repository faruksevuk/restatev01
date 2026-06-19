import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import {
  getListingBySlug,
  getListingMedia,
  getAgentProfile,
} from "@/lib/listings";
import { formatPrice, formatArea, formatNumber } from "@/lib/format";
import { LeadForm } from "@/components/forms/LeadForm";
import { NeighborhoodFlyover } from "@/components/maps/NeighborhoodFlyover";
import { NeighborhoodMap2D } from "@/components/maps/NeighborhoodMap2D";
import { TourLauncher } from "@/components/tour/TourLauncher";
import type { Metadata } from "next";
import { alternates, SITE_URL } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const listing = await getListingBySlug(slug, locale);
  if (!listing) return {};
  return {
    title: listing.title ?? slug,
    description: listing.description ?? undefined,
    alternates: alternates(locale, `/listings/${slug}`),
    openGraph: {
      title: listing.title ?? slug,
      description: listing.description ?? undefined,
      images: listing.cover_image ? [listing.cover_image] : undefined,
      type: "website",
    },
  };
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-lg">{value}</p>
    </div>
  );
}

function Module({
  title,
  note,
  ready,
}: {
  title: string;
  note: string;
  ready?: boolean;
}) {
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/40 px-4 text-center">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted">{note}</p>
      {ready ? (
        <span className="mt-1 rounded-full bg-accent/20 px-3 py-0.5 text-xs text-accent">
          ● ready
        </span>
      ) : null}
    </div>
  );
}

export default async function ListingDetail({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const listing = await getListingBySlug(slug, locale);
  if (!listing) notFound();

  const [media, agent] = await Promise.all([
    getListingMedia(listing.id),
    getAgentProfile(),
  ]);
  const t = await getTranslations();

  const typeLabels: Record<string, string> = {
    apartment: t("propertyType.apartment"),
    villa: t("propertyType.villa"),
    land: t("propertyType.land"),
    commercial: t("propertyType.commercial"),
    building: t("propertyType.building"),
    office: t("propertyType.office"),
  };
  const txnLabels: Record<string, string> = {
    sale: t("transaction.sale"),
    rent: t("transaction.rent"),
  };

  const isLand = listing.property_type === "land";
  const isRent = listing.transaction_type === "rent";
  const features = (listing.features ?? {}) as Record<string, unknown>;
  const amenities = Array.isArray(features.amenities)
    ? (features.amenities as string[])
    : [];
  const price = formatPrice(listing.price, listing.currency, locale);
  const waHref = agent?.whatsapp
    ? `https://wa.me/${agent.whatsapp}?text=${encodeURIComponent(`${listing.title} — ${price}`)}`
    : "#";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: listing.title,
    description: listing.description,
    url: `${SITE_URL}/${locale}/listings/${listing.slug}`,
    ...(listing.cover_image ? { image: `${SITE_URL}${listing.cover_image}` } : {}),
    ...(listing.price != null
      ? {
          offers: {
            "@type": "Offer",
            price: listing.price,
            priceCurrency: listing.currency,
          },
        }
      : {}),
    ...(listing.area_m2 != null
      ? {
          floorSize: {
            "@type": "QuantitativeValue",
            value: listing.area_m2,
            unitCode: "MTK",
          },
        }
      : {}),
    ...(listing.city
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: listing.city,
            addressCountry: "TR",
          },
        }
      : {}),
  };

  return (
    <article className="mx-auto max-w-6xl px-6 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link href="/listings" className="text-sm text-muted transition hover:text-accent">
        ← {t("detail.back")}
      </Link>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-border sm:row-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={media[0]?.url ?? listing.cover_image ?? "/demo/listing-1.svg"}
            alt={listing.title ?? ""}
            className="aspect-[4/3] h-full w-full object-cover"
          />
        </div>
        {media.slice(1, 3).map((m) => (
          <div key={m.id} className="overflow-hidden rounded-2xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={m.url ?? ""}
              alt=""
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex gap-2">
            <span className="rounded-full border border-border px-3 py-1 text-xs uppercase tracking-wide text-accent">
              {typeLabels[listing.property_type] ?? listing.property_type}
            </span>
            <span className="rounded-full bg-accent/90 px-3 py-1 text-xs uppercase tracking-wide text-background">
              {txnLabels[listing.transaction_type]}
            </span>
          </div>
          <h1 className="mt-3 text-4xl sm:text-5xl">{listing.title}</h1>
          <p className="mt-2 text-muted">{listing.city}</p>
        </div>
        <p className="font-display text-3xl text-accent">
          {price}
          {isRent ? (
            <span className="text-lg text-muted"> {t("transaction.perMonth")}</span>
          ) : null}
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-10">
          <section>
            <h2 className="text-2xl">{t("detail.overview")}</h2>
            <p className="mt-3 leading-relaxed text-muted">{listing.description}</p>
          </section>

          <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {!isLand && listing.bedrooms != null && (
              <Spec label={t("card.bed")} value={String(listing.bedrooms)} />
            )}
            {!isLand && listing.bathrooms != null && (
              <Spec label={t("card.bath")} value={String(listing.bathrooms)} />
            )}
            {listing.area_m2 != null && (
              <Spec
                label={isLand ? t("detail.plotArea") : t("detail.area")}
                value={formatArea(listing.area_m2, locale)}
              />
            )}
            {isLand && typeof features.zoning === "string" && (
              <Spec label={t("detail.zoning")} value={features.zoning} />
            )}
            {isLand && typeof features.frontage_m === "number" && (
              <Spec
                label={t("detail.frontage")}
                value={`${formatNumber(features.frontage_m, locale)} m`}
              />
            )}
          </section>

          {amenities.length > 0 && (
            <section>
              <h2 className="text-2xl">{t("detail.amenities")}</h2>
              <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-muted sm:grid-cols-3">
                {amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <span className="text-accent">·</span>
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {listing.lat != null && listing.lng != null && (
            <section>
              <h2 className="text-2xl">{t("detail.flyover")}</h2>
              <div className="mt-3 h-72 overflow-hidden rounded-2xl border border-border bg-card sm:h-96">
                <NeighborhoodFlyover lat={listing.lat} lng={listing.lng} />
              </div>
            </section>
          )}

          {!isLand && (
            <section className="flex flex-col gap-4">
              {listing.splat_status === "ready" && listing.splat_url ? (
                <TourLauncher
                  url={listing.splat_url}
                  title={t("detail.tour")}
                  cta={t("detail.viewTour")}
                  sample={t("detail.tourSample")}
                  loadingLabel={t("detail.tourLoading")}
                  errorLabel={t("detail.tourError")}
                />
              ) : (
                <Module title={t("detail.tour")} note={t("detail.tourSoon")} />
              )}
              <Module
                title={t("detail.floorplan")}
                note={t("detail.floorplanSoon")}
              />
            </section>
          )}

          {(listing.neighborhood_blurb || listing.lat != null) && (
            <section>
              <h2 className="text-2xl">{t("detail.neighborhood")}</h2>
              {listing.neighborhood_blurb && (
                <p className="mt-3 text-muted">{listing.neighborhood_blurb}</p>
              )}
              {listing.lat != null && listing.lng != null && (
                <>
                  <div className="mt-4 h-64 overflow-hidden rounded-2xl border border-border bg-card">
                    <NeighborhoodMap2D lat={listing.lat} lng={listing.lng} />
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${listing.lat},${listing.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm text-accent hover:underline"
                  >
                    {t("detail.directions")} →
                  </a>
                </>
              )}
            </section>
          )}
        </div>

        <aside className="h-fit rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={agent?.photo_url ?? "/demo/agent.svg"}
              alt={agent?.name ?? ""}
              className="h-12 w-12 rounded-full border border-border"
            />
            <div>
              <p className="font-medium">{agent?.name}</p>
              <p className="text-xs text-muted">{agent?.title}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#25D366] px-4 py-3 text-center font-medium text-black transition hover:opacity-90"
            >
              {t("detail.whatsapp")}
            </a>
            <div className="border-t border-border pt-4">
              <p className="mb-3 text-sm font-medium">{t("detail.requestViewing")}</p>
              <LeadForm intent="viewing" listingId={listing.id} />
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
