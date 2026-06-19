import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";
import { sql } from "@/lib/neon/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["", "/listings", "/about", "/contact", "/privacy"];
  const rows = (await sql`
    select slug from listings where status = 'published'
  `) as { slug: string }[];
  const listingPaths = rows.map((r) => `/listings/${r.slug}`);

  const entries: MetadataRoute.Sitemap = [];
  for (const p of [...staticPaths, ...listingPaths]) {
    for (const loc of routing.locales) {
      entries.push({
        url: `${SITE_URL}/${loc}${p}`,
        changeFrequency: p.startsWith("/listings") ? "weekly" : "monthly",
        priority: p === "" ? 1 : p.startsWith("/listings/") ? 0.8 : 0.6,
      });
    }
  }
  return entries;
}
