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
