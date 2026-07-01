import type { MetadataRoute } from "next";
import { createPublicClient } from "@emlak/db/public";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("properties")
    .select("slug, updated_at, agent:agents(slug)")
    .eq("status", "published");

  const rows = data ?? [];
  const listings: MetadataRoute.Sitemap = rows.map((p) => ({
    url: `${base}/p/${p.slug}`,
    lastModified: p.updated_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Agent profiles that have at least one published listing.
  const agentSlugs = new Set(
    rows
      .map((p) => (p.agent as { slug: string } | null)?.slug)
      .filter(Boolean) as string[],
  );
  const agents: MetadataRoute.Sitemap = [...agentSlugs].map((slug) => ({
    url: `${base}/a/${slug}`,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/search`, changeFrequency: "daily", priority: 0.7 },
    ...listings,
    ...agents,
  ];
}
