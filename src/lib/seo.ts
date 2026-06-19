import { routing } from "@/i18n/routing";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

// Canonical + hreflang alternates for a given locale and locale-agnostic path
// (e.g. "" for home, "/listings", "/listings/some-slug").
export function alternates(locale: string, path = "") {
  const p = path === "/" ? "" : path;
  const languages: Record<string, string> = {};
  for (const loc of routing.locales) languages[loc] = `${SITE_URL}/${loc}${p}`;
  languages["x-default"] = `${SITE_URL}/${routing.defaultLocale}${p}`;
  return { canonical: `${SITE_URL}/${locale}${p}`, languages };
}
