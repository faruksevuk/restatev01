import { cache } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Phone, MapPin, Home, Ruler, DoorOpen, Tag, MessageCircle } from "lucide-react";
import { createPublicClient } from "@emlak/db/public";
import { Wordmark } from "@/components/brand";
import { brandTheme } from "@/lib/color";
import { waHref, telHref } from "@/lib/links";
import { TourHero } from "@/components/public/tour-hero";
import { PropertyGallery } from "@/components/public/property-gallery";
import { LazyMap } from "@/components/public/lazy-map";
import { ShareButton } from "@/components/public/share-button";
import { LeadForm } from "@/components/public/lead-form";
import { TrackView } from "@/components/public/track";
import { Card } from "@/components/ui/card";
import { Reveal, RevealItem } from "@/components/motion/reveal";
import { StaggerGroup } from "@/components/motion/stagger-group";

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
      "id, title, description, type, price, currency, address, district, city, lat, lng, area_m2, rooms, has_tour, cover_url, slug, agent:agents(full_name, phone, whatsapp, agency_name, slug, bio, logo_url, brand_color)",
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

  // FR-4: only a QA-passing tour is shown; otherwise photo fallback.
  const { data: tour } = await supabase
    .from("tours")
    .select("splat_url")
    .eq("property_id", data.id)
    .eq("qa_status", "pass")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return { property: data, media: media ?? [], tourUrl: tour?.splat_url ?? null };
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

  // Branded share card (agent color/logo, price, 3B TUR badge) for WhatsApp/IG.
  const ogImage = `/api/og/listing/${slug}`;

  return {
    title: property.title,
    description,
    openGraph: {
      title: property.title,
      description,
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: property.title,
      description,
      images: [ogImage],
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

  const { property, media, tourUrl } = result;
  const agent = property.agent as {
    full_name: string;
    phone: string | null;
    whatsapp: string | null;
    agency_name: string | null;
    slug: string;
    bio: string | null;
    logo_url: string | null;
    brand_color: string | null;
  } | null;

  const theme = brandTheme(agent?.brand_color);
  const waNumber = agent?.whatsapp || agent?.phone;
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
    <div className="min-h-dvh" style={theme}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // Escape < > & so agent-controlled title/description can't break out
          // of the script tag (</script> XSS). Safe in application/ld+json.
          __html: JSON.stringify(jsonLd)
            .replace(/</g, "\\u003c")
            .replace(/>/g, "\\u003e")
            .replace(/&/g, "\\u0026")
        }}
      />
      <TrackView propertyId={property.id} />

      <header className="border-b border-line bg-surface/70 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Wordmark />
          <ShareButton propertyId={property.id} title={property.title} />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {/* Hero — 3D tour (FR-5) with graceful photo fallback (FR-4) */}
        <TourHero
          tourUrl={tourUrl}
          image={heroImage}
          propertyId={property.id}
          title={property.title}
        />

        {/* Title + location */}
        <Reveal className="mt-8">
          {location ? (
            <p className="eyebrow mb-2 inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {location}
            </p>
          ) : null}
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-[2.75rem] sm:leading-[1.05]">
            {property.title}
          </h1>
          {price ? (
            <p className="mt-3 font-display text-3xl font-bold text-lime-700">
              {price}
            </p>
          ) : null}
        </Reveal>

        {/* Facts — lime-chip stat cards */}
        <StaggerGroup
          className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4"
          gap={0.06}
        >
          {facts.map(({ icon: Icon, label, value }) => (
            <RevealItem key={label}>
              <Card className="h-full gap-0 rounded-[18px] border-line p-4 shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-lime-100 text-lime-700">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-faint">
                  {label}
                </div>
                <p className="mt-0.5 font-display text-lg font-semibold text-ink">
                  {value}
                </p>
              </Card>
            </RevealItem>
          ))}
        </StaggerGroup>

        {galleryImages.length > 0 ? (
          <Reveal as="section" className="mt-12">
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">
              Fotoğraflar
            </h2>
            <PropertyGallery images={galleryImages} />
          </Reveal>
        ) : null}

        {property.description ? (
          <Reveal as="section" className="mt-12">
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">
              Açıklama
            </h2>
            <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed text-muted">
              {property.description}
            </p>
          </Reveal>
        ) : null}

        {property.lat != null && property.lng != null ? (
          <Reveal as="section" className="mt-12">
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">
              Konum
            </h2>
            <LazyMap lat={property.lat} lng={property.lng} />
          </Reveal>
        ) : null}

        {/* Agent contact + lead form — lead card sticks on desktop */}
        <section className="mt-12 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
          <Reveal>
            <Card className="gap-0 rounded-[22px] border-line p-6 shadow-card">
            <p className="eyebrow mb-3">Danışman</p>
            {agent ? (
              <>
                <div className="flex items-center gap-3">
                  {agent.logo_url ? (
                    <Image
                      src={agent.logo_url}
                      alt={agent.full_name || "Danışman"}
                      width={48}
                      height={48}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                  ) : null}
                  <div>
                    <p className="font-display text-2xl font-semibold text-ink">
                      {agent.full_name || "Danışman"}
                    </p>
                    {agent.agency_name ? (
                      <p className="text-sm text-muted">{agent.agency_name}</p>
                    ) : null}
                  </div>
                </div>
                {agent.bio ? (
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {agent.bio}
                  </p>
                ) : null}
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {waNumber ? (
                    <a
                      href={waHref(
                        waNumber,
                        `Merhaba, "${property.title}" ilanınız hakkında bilgi almak istiyorum: ${siteUrl}/p/${property.slug}`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-lime transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  ) : null}
                  {agent.phone ? (
                    <a
                      href={telHref(agent.phone)}
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-sm font-medium text-ink hover:border-accent/60"
                    >
                      <Phone className="h-4 w-4 text-accent" />
                      {agent.phone}
                    </a>
                  ) : null}
                </div>
                <div className="mt-4">
                  <Link
                    href={`/a/${agent.slug}`}
                    className="text-sm font-medium text-lime-700 hover:text-accent-strong"
                  >
                    Danışmanın diğer ilanları →
                  </Link>
                </div>
              </>
            ) : null}
            </Card>
          </Reveal>

          <Reveal delay={0.05} className="lg:sticky lg:top-8">
            <Card className="gap-0 rounded-[22px] border-line p-6 shadow-card">
              <p className="eyebrow mb-1">İletişim</p>
              <h2 className="mb-4 font-display text-2xl font-semibold text-ink">
                Bu mülkle ilgileniyorum
              </h2>
              <LeadForm propertyId={property.id} />
            </Card>
          </Reveal>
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
