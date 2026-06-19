"use client";

import { useTranslations } from "next-intl";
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

export function FilterBar() {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const type = params.get("type") ?? "";
  const txn = params.get("txn") ?? "";

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  const selectClass =
    "rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        aria-label={t("listings.filters.type")}
        value={type}
        onChange={(e) => setParam("type", e.target.value)}
        className={selectClass}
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
        value={txn}
        onChange={(e) => setParam("txn", e.target.value)}
        className={selectClass}
      >
        <option value="">{t("listings.filters.allTransactions")}</option>
        <option value="sale">{t("transaction.sale")}</option>
        <option value="rent">{t("transaction.rent")}</option>
      </select>

      {(type || txn) && (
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
