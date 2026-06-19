"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";

const TYPES = [
  "apartment",
  "villa",
  "land",
  "commercial",
  "building",
  "office",
] as const;
const PRICES = [500000, 1000000, 2000000, 5000000];

export function FilterBar({ cities }: { cities: string[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const get = (k: string) => params.get(k) ?? "";
  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  const priceFmt = (n: number) =>
    new Intl.NumberFormat(locale, {
      notation: "compact",
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 1,
    }).format(n);

  const sel =
    "rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground";
  const hasActive = get("type") || get("txn") || get("city") || get("maxPrice");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        aria-label={t("listings.filters.type")}
        value={get("type")}
        onChange={(e) => setParam("type", e.target.value)}
        className={sel}
      >
        <option value="">{t("listings.filters.allTypes")}</option>
        {TYPES.map((ty) => (
          <option key={ty} value={ty}>
            {t(`propertyType.${ty}` as "propertyType.apartment")}
          </option>
        ))}
      </select>

      <select
        aria-label={t("listings.filters.transaction")}
        value={get("txn")}
        onChange={(e) => setParam("txn", e.target.value)}
        className={sel}
      >
        <option value="">{t("listings.filters.allTransactions")}</option>
        <option value="sale">{t("transaction.sale")}</option>
        <option value="rent">{t("transaction.rent")}</option>
      </select>

      <select
        aria-label={t("listings.filters.location")}
        value={get("city")}
        onChange={(e) => setParam("city", e.target.value)}
        className={sel}
      >
        <option value="">{t("listings.filters.allLocations")}</option>
        {cities.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        aria-label={t("listings.filters.priceMax")}
        value={get("maxPrice")}
        onChange={(e) => setParam("maxPrice", e.target.value)}
        className={sel}
      >
        <option value="">{t("listings.filters.anyPrice")}</option>
        {PRICES.map((p) => (
          <option key={p} value={p}>
            ≤ {priceFmt(p)}
          </option>
        ))}
      </select>

      {hasActive && (
        <button
          type="button"
          onClick={() => router.replace(pathname)}
          className="rounded-lg border border-border px-3 py-2 text-sm text-muted transition hover:text-accent"
        >
          {t("listings.filters.reset")}
        </button>
      )}
    </div>
  );
}
