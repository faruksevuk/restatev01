import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createServerSupabase } from "@emlak/db/server";
import { Wordmark } from "@/components/brand";
import { TourFrame } from "@/components/tour-frame";

export const dynamic = "force-dynamic";

// Only ever resolve PUBLISHED properties — a draft (or missing) slug is a 404
// for everyone, including the owner viewing the public URL (FR-1 acceptance).
async function getPublished(slug: string) {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("properties")
    .select(
      "id, title, description, district, city, price, currency, area_m2, rooms, type, has_tour, slug",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPublished(slug);
  if (!property) return { title: "İlan bulunamadı" };
  return {
    title: property.title,
    description: property.description ?? undefined,
  };
}

export default async function PublicPropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPublished(slug);
  if (!property) notFound();

  const location = [property.district, property.city].filter(Boolean).join(", ");

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Wordmark />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {/* M1 renders a minimal published shell; the full FR-7 layout (gallery,
            map, lead form, SEO) is built in M2. */}
        <TourFrame
          className="aspect-[16/9]"
          caption={
            property.has_tour
              ? "3B tur yükleniyor…"
              : "Bu ilan için 3B tur hazırlanıyor."
          }
        />

        <div className="mt-6">
          {location ? <p className="eyebrow mb-2">{location}</p> : null}
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
            {property.title}
          </h1>
          {property.price != null ? (
            <p className="mt-2 text-xl text-accent">
              {new Intl.NumberFormat("tr-TR").format(Number(property.price))}{" "}
              {property.currency}
            </p>
          ) : null}
          {property.description ? (
            <p className="mt-4 max-w-2xl text-muted">{property.description}</p>
          ) : null}
        </div>
      </main>
    </div>
  );
}
