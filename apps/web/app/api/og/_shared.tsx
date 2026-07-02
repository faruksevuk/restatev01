// Shared bits for the branded OG share cards (WhatsApp/Instagram previews).

const CURRENCY: Record<string, string> = { TRY: "₺", USD: "$", EUR: "€" };

export function priceText(price: number | null, currency: string): string | null {
  if (price == null) return null;
  const sym = CURRENCY[currency] ?? currency;
  return `${new Intl.NumberFormat("tr-TR").format(Number(price))} ${sym}`;
}

/**
 * Inter (latin-ext → Turkish glyphs), served from /public/fonts and fetched from
 * the request origin. Bundler-agnostic (works in Turbopack dev + Vercel), unlike
 * the `fetch(new URL(..., import.meta.url))` file-URL pattern which Turbopack dev
 * doesn't implement. `origin` comes from the incoming request URL.
 */
export async function ogFonts(origin: string) {
  const load = (w: 400 | 700) =>
    fetch(`${origin}/fonts/inter-latin-ext-${w}-normal.woff`).then((r) => {
      if (!r.ok) throw new Error(`font ${w} ${r.status}`);
      return r.arrayBuffer();
    });
  const [bold, regular] = await Promise.all([load(700), load(400)]);
  return [
    { name: "Inter", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Inter", data: regular, weight: 400 as const, style: "normal" as const },
  ];
}

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_HEADERS = {
  "cache-control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
};

// satori server-fetches <img src>, so only allow our own Supabase storage
// public URLs here — blocks SSRF via an agent-controlled logo/cover URL.
const STORAGE_PUBLIC =
  /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//;
export function safeImg(url: string | null | undefined): string | null {
  return url && STORAGE_PUBLIC.test(url) ? url : null;
}

const LIME = "#84d626";
export function brandOf(color: string | null | undefined): string {
  return color && /^#[0-9a-fA-F]{6}$/.test(color) ? color : LIME;
}
export function readableOn(hex: string): string {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return "#16210a";
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 >= 150 ? "#16210a" : "#ffffff";
}
