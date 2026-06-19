import { formatPrice, formatTRY, USD_TO_TRY } from "@/lib/format";

// Turkish Lira primary, US Dollar underneath. The stored figure is in USD;
// TRY is shown at the demo rate (USD_TO_TRY).
export function PriceTag({
  usd,
  locale,
  perMonth,
  size = "md",
}: {
  usd: number | null;
  locale: string;
  perMonth?: string | null;
  size?: "md" | "lg";
}) {
  if (usd == null) return null;
  const primary =
    size === "lg" ? "font-display text-3xl sm:text-4xl" : "font-display text-2xl";
  return (
    <div className="leading-tight">
      <p className={`${primary} text-accent`}>
        {formatTRY(usd * USD_TO_TRY, locale)}
        {perMonth ? <span className="text-base text-muted"> {perMonth}</span> : null}
      </p>
      <p className="mt-1 text-sm text-muted">
        ≈ {formatPrice(usd, "USD", locale)}
        {perMonth ? ` ${perMonth}` : ""}
      </p>
    </div>
  );
}
