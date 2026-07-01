import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { Phone, MapPin, Home, Ruler, DoorOpen, Tag } from "lucide-react";
import { createPublicClient } from "@emlak/db/public";
import { Wordmark } from "@/components/brand";
import { TourFrame } from "@/components/tour-frame";
import { PropertyGallery } from "@/components/public/property-gallery";
import { LazyMap } from "@/components/public/lazy-map";
import { ShareButton } from "@/components/public/share-button";
import { LeadForm } from "@/components/public/lead-form";
import { TrackView } from "@/components/public/track";

// ISR: cached, revalidated on publish/update via revalidatePath (see actions).
export const revalidate = 60;

const typeLabel: Record<string, string> = {
  konut: "Konut",
  isyeri: "İş yeri",
  arsa: "Arsa",
};
const currencySymbol: Record<string, string> = { TRY: "₺", USD: "$", EUR: "€" };

const getProperty = cache(async (slug: string) => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("properties")
    .select(
      "id, title, description, type, price, currency, address, district, city, lat, lng, area_m2, rooms, has_tour, cover_url, slug, agent:agents(full_name, phone, agency_name, slug, bio)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;

  const { data: media } = await supabase
    .from("property_media")
    .select("id, url")
    .eq("property_id", data.id)
    .order("sort_order", { ascending: true });

  return { property: data, media: media ?? [] };
});

function priceText(price: number | null, currency: string) {
  if (price == null) return null;
  const sym = currencySymbol[currency] ?? currency;
  return `${new Intl.NumberFormat("tr-TR").format(Number(price))} ${sym}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProperty(slug);
  if (!result) return { title: "İlan bulunamadı" };
  const { property } = result;
  const loc = [property.district, property.city].filter(Boolean).join(", ");
  const price = priceText(property.price, property.currency);
  const description =
    property.description ??
    (`${loc ? loc + " · " : ""}${price ?? ""}`.trim() || property.title);

  return {
    title: property.title,
    description,
    openGraph: {
      title: property.title,
      description,
      type: "website",
      images: property.cover_url ? [{ url: property.cover_url }] : undefined,
    },
    twitter: {
      card: property.cover_url ? "summary_large_image" : "summary",
      title: property.title,
      description,
      images: property.cover_url ? [property.cover_url] : undefined,
    },
  };
}

export default async function PublicPropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getProperty(slug);
  if (!result) notFound();

  const { property, media } = result;
  const agent = property.agent as {
    full_name: string;
    phone: string | null;
    agency_name: string | null;
    slug: string;
    bio: string | null;
  } | null;

  const location = [property.district, property.city].filter(Boolean).join(", ");
  const price = priceText(property.price, property.currency);
  const heroImage = property.cover_url ?? media[0]?.url ?? null;
  const galleryImages = media.filter((m) => m.url !== heroImage);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.description ?? undefined,
    url: `${siteUrl}/p/${property.slug}`,
    image: heroImage ?? undefined,
    ...(property.price != null && {
      offers: {
        "@type": "Offer",
        price: property.price,
        priceCurrency: property.currency,
      },
    }),
    ...(location && {
      address: {
        "@type": "PostalAddress",
        addressLocality: property.district ?? undefined,
        addressRegion: property.city ?? undefined,
      },
    }),
  };

  const facts = [
    price && { icon: Tag, label: "Fiyat", value: price },
    { icon: Home, label: "Tür", value: typeLabel[property.type] ?? property.type },
    property.rooms && { icon: DoorOpen, label: "Oda", value: property.rooms },
    property.area_m2 != null && {
      icon: Ruler,
      label: "Alan",
      value: `${property.area_m2} m²`,
    },
  ].filter(Boolean) as { icon: typeof Tag; label: string; value: string }[];

  return (
    <div className="min-h-dvh">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TrackView propertyId={property.id} />

      <header className="border-b border-line bg-surface/70 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Wordmark />
          <ShareButton propertyId={property.id} title={property.title} />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {/* Hero — tour when available (M3), else photo fallback, else placeholder */}
        {heroImage ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-card">
            <Image
              src={heroImage}
              alt={property.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
            <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/40 px-2.5 py-1 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-strong" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                {property.has_tour ? "3B Tur" : "Fotoğraf"}
              </span>
            </div>
          </div>
        ) : (
          <TourFrame
            className="aspect-[16/9]"
            caption="Bu ilan için 3B tur hazırlanıyor."
          />
        )}

        {/* Title + location */}
        <div className="mt-6">
          {location ? (
            <p className="eyebrow mb-2 inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {location}
            </p>
          ) : null}
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {property.title}
          </h1>
          {price ? (
            <p className="mt-2 font-display text-2xl text-accent">{price}</p>
          ) : null}
        </div>

        {/* Facts */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-xl border border-line bg-surface p-4 shadow-soft"
            >
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-faint">
                <Icon className="h-3.5 w-3.5" /> {label}
              </div>
              <p className="mt-1.5 font-medium text-ink">{value}</p>
            </div>
          ))}
        </div>

        {galleryImages.length > 0 ? (
          <section className="mt-10">
            <h2 className="mb-3 font-display text-lg font-semibold text-ink">
              Fotoğraflar
            </h2>
            <PropertyGallery images={galleryImages} />
          </section>
        ) : null}

        {property.description ? (
          <section className="mt-10">
            <h2 className="mb-3 font-display text-lg font-semibold text-ink">
              Açıklama
            </h2>
            <p className="max-w-2xl whitespace-pre-line leading-relaxed text-muted">
              {property.description}
            </p>
          </section>
        ) : null}

        {property.lat != null && property.lng != null ? (
          <section className="mt-10">
            <h2 className="mb-3 font-display text-lg font-semibold text-ink">
              Konum
            </h2>
            <LazyMap lat={property.lat} lng={property.lng} />
          </section>
        ) : null}

        {/* Agent contact + lead form */}
        <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft">
            <p className="eyebrow mb-3">Danışman</p>
            {agent ? (
              <>
                <p className="font-display text-xl font-semibold text-ink">
                  {agent.full_name || "Danışman"}
                </p>
                {agent.agency_name ? (
                  <p className="text-sm text-muted">{agent.agency_name}</p>
                ) : null}
                {agent.bio ? (
                  <p className="mt-3 text-sm text-muted">{agent.bio}</p>
                ) : null}
                {agent.phone ? (
                  <a
                    href={`tel:${agent.phone.replace(/\s/g, "")}`}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-on-accent hover:bg-accent-strong"
                  >
                    <Phone className="h-4 w-4" />
                    {agent.phone}
                  </a>
                ) : null}
              </>
            ) : null}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft">
            <p className="eyebrow mb-1">İletişim</p>
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">
              Bu mülkle ilgileniyorum
            </h2>
            <LeadForm propertyId={property.id} />
          </div>
        </section>
      </main>

      <footer className="mt-12 border-t border-line px-6 py-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between text-xs text-faint">
          <Wordmark />
          <span>© {new Date().getFullYear()} emlak-platform</span>
        </div>
      </footer>
    </div>
  );
}
