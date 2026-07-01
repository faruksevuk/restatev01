import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createPublicClient } from "@emlak/db/public";
import { TourHero } from "@/components/public/tour-hero";

export const revalidate = 60;
export const metadata: Metadata = { robots: { index: false } };

/**
 * FR-9: standalone, login-free tour widget for iframe embedding on marketplace
 * ads or agent sites. Full-bleed viewer with photo fallback.
 */
export default async function EmbedPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();

  const { data: property } = await supabase
    .from("properties")
    .select("id, title, cover_url, status")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!property) notFound();

  const { data: media } = await supabase
    .from("property_media")
    .select("url")
    .eq("property_id", property.id)
    .order("sort_order", { ascending: true })
    .limit(1);

  const { data: tour } = await supabase
    .from("tours")
    .select("splat_url")
    .eq("property_id", property.id)
    .eq("qa_status", "pass")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const image = property.cover_url ?? media?.[0]?.url ?? null;

  return (
    <main className="h-dvh w-full bg-base">
      <TourHero
        tourUrl={tour?.splat_url ?? null}
        image={image}
        propertyId={property.id}
        title={property.title}
        fill
      />
    </main>
  );
}
