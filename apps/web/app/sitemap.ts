import type { MetadataRoute } from "next";
import { createPublicClient } from "@emlak/db/public";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("properties")
    .select("slug, updated_at")
    .eq("status", "published");

  const listings: MetadataRoute.Sitemap = (data ?? []).map((p) => ({
    url: `${base}/p/${p.slug}`,
    lastModified: p.updated_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    ...listings,
  ];
}
