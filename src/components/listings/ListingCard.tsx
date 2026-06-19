import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatPrice, formatArea } from "@/lib/format";
import type { Listing } from "@/lib/listings";

export async function ListingCard({
  listing,
  locale,
}: {
  listing: Listing;
  locale: string;
}) {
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

  const isRent = listing.transaction_type === "rent";
  const price = formatPrice(listing.price, listing.currency, locale);

  return (
    <Link
      href={`/listings/${listing.slug}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-card transition hover:border-accent/50"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={listing.cover_image ?? "/demo/listing-1.svg"}
          alt={listing.title ?? ""}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute start-3 top-3 flex gap-2">
          <span className="rounded-full bg-background/80 px-3 py-1 text-xs uppercase tracking-wide text-accent backdrop-blur">
            {typeLabels[listing.property_type] ?? listing.property_type}
          </span>
          <span className="rounded-full bg-accent/90 px-3 py-1 text-xs font-medium uppercase tracking-wide text-background">
            {txnLabels[listing.transaction_type]}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-3 p-5">
        <h3 className="text-xl leading-snug">{listing.title}</h3>
        <p className="text-sm text-muted">{listing.city}</p>
        <p className="font-display text-2xl text-accent">
          {price}
          {isRent ? (
            <span className="text-base text-muted"> {t("transaction.perMonth")}</span>
          ) : null}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          {listing.bedrooms != null && (
            <span>
              {listing.bedrooms} {t("card.bed")}
            </span>
          )}
          {listing.bathrooms != null && (
            <span>
              {listing.bathrooms} {t("card.bath")}
            </span>
          )}
          {listing.area_m2 != null && <span>{formatArea(listing.area_m2, locale)}</span>}
        </div>
      </div>
    </Link>
  );
}
