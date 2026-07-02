// Contact/social link helpers shared by the agent microsite + listing pages.
// WhatsApp is the primary Turkish contact channel.

/** Best-effort Turkish phone → international digits (no +) for wa.me. */
export function normalizePhoneIntl(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("90")) return d; // already has TR country code
  if (d.startsWith("0")) d = d.slice(1); // drop trunk 0
  if (d.length === 10 && d.startsWith("5")) return "90" + d; // TR mobile
  return d;
}

export function waHref(raw: string, text?: string): string {
  const num = normalizePhoneIntl(raw);
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${num}${q}`;
}

export function telHref(raw: string): string {
  return `tel:${raw.replace(/\s/g, "")}`;
}

/** Accepts "@handle", "handle", or a full instagram URL. */
export function instagramHref(handle: string): string {
  const h = handle
    .trim()
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/\/+$/, "");
  return `https://instagram.com/${h}`;
}

/** Ensure an external URL has a scheme. */
export function externalHref(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}
