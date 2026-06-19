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
    <Link href={`/listings/${listing.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-border bg-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={listing.cover_image ?? "/demo/listing-1.svg"}
          alt={listing.title ?? ""}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          loading="lazy"
        />
        <span className="absolute start-4 top-4 rounded-full bg-background/90 px-3 py-1 text-[0.68rem] uppercase tracking-[0.12em] text-foreground backdrop-blur">
          {txnLabels[listing.transaction_type]}
        </span>
      </div>
      <div className="mt-5 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.14em] text-muted">
          <span>{typeLabels[listing.property_type] ?? listing.property_type}</span>
          {listing.city && (
            <>
              <span aria-hidden>·</span>
              <span>{listing.city}</span>
            </>
          )}
        </div>
        <h3 className="font-display text-[1.7rem] leading-tight transition-colors group-hover:text-accent">
          {listing.title}
        </h3>
        <p className="text-lg text-accent">
          {price}
          {isRent ? (
            <span className="text-sm text-muted"> {t("transaction.perMonth")}</span>
          ) : null}
        </p>
        {(listing.bedrooms != null || listing.area_m2 != null) && (
          <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-3 text-sm text-muted">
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
            {listing.area_m2 != null && (
              <span>{formatArea(listing.area_m2, locale)}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
