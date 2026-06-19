// Locale-aware formatters (thin wrappers over Intl).

export function formatPrice(
  value: number | null | undefined,
  currency: string,
  locale: string,
): string {
  if (value == null) return "";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(
  value: number | null | undefined,
  locale: string,
): string {
  if (value == null) return "";
  return new Intl.NumberFormat(locale).format(value);
}

export function formatArea(
  value: number | null | undefined,
  locale: string,
): string {
  if (value == null) return "";
  return `${formatNumber(value, locale)} m²`;
}

// Demo display FX rate (USD -> TRY). Replace with a live or agent-set rate at deploy.
export const USD_TO_TRY = 42;

export function formatTRY(
  amount: number | null | undefined,
  locale: string,
): string {
  if (amount == null) return "";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(amount);
}
