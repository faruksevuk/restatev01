import "server-only";
import { sql } from "@/lib/neon/db";

export type Listing = {
  id: string;
  slug: string;
  status: string;
  transaction_type: "sale" | "rent";
  property_type: string;
  city: string | null;
  price: number | null;
  currency: string;
  bedrooms: number | null;
  bathrooms: number | null;
  area_m2: number | null;
  lat: number | null;
  lng: number | null;
  ada_no: string | null;
  parsel_no: string | null;
  features: Record<string, unknown>;
  cover_image: string | null;
  splat_status: string;
  splat_url: string | null;
  floorplan_url: string | null;
  title: string | null;
  description: string | null;
  neighborhood_blurb: string | null;
};

export type ListingMedia = {
  id: string;
  url: string | null;
  type: string;
  sort_order: number;
  label: string | null;
};

export type AgentProfile = {
  id: string;
  name: string;
  title: string | null;
  photo_url: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  socials: Record<string, string>;
  bio: Record<string, string>;
};

// Note: the neon() tagged template does NOT compose SQL fragments — only ${} values
// are parameterized — so the column list is written inline in each query.
export async function getPublishedListings(locale: string): Promise<Listing[]> {
  const rows = await sql`
    select l.id, l.slug, l.status, l.transaction_type, l.property_type, l.city,
           l.price::float8 as price, l.currency, l.bedrooms, l.bathrooms,
           l.area_m2::float8 as area_m2, l.lat, l.lng, l.ada_no, l.parsel_no, l.features, l.cover_image,
           l.splat_status, l.splat_url, l.floorplan_url,
           coalesce(t.title, td.title) as title,
           coalesce(t.description, td.description) as description,
           coalesce(t.neighborhood_blurb, td.neighborhood_blurb) as neighborhood_blurb
    from listings l
    left join listing_translations t on t.listing_id = l.id and t.locale = ${locale}
    left join listing_translations td on td.listing_id = l.id and td.locale = 'tr'
    where l.status = 'published'
    order by l.created_at desc
  `;
  return rows as Listing[];
}

export async function getListingBySlug(
  slug: string,
  locale: string,
): Promise<Listing | null> {
  const rows = await sql`
    select l.id, l.slug, l.status, l.transaction_type, l.property_type, l.city,
           l.price::float8 as price, l.currency, l.bedrooms, l.bathrooms,
           l.area_m2::float8 as area_m2, l.lat, l.lng, l.ada_no, l.parsel_no, l.features, l.cover_image,
           l.splat_status, l.splat_url, l.floorplan_url,
           coalesce(t.title, td.title) as title,
           coalesce(t.description, td.description) as description,
           coalesce(t.neighborhood_blurb, td.neighborhood_blurb) as neighborhood_blurb
    from listings l
    left join listing_translations t on t.listing_id = l.id and t.locale = ${locale}
    left join listing_translations td on td.listing_id = l.id and td.locale = 'tr'
    where l.slug = ${slug} and l.status = 'published'
    limit 1
  `;
  return (rows[0] as Listing) ?? null;
}

export async function getListingMedia(
  listingId: string,
): Promise<ListingMedia[]> {
  const rows = await sql`
    select id, url, type, sort_order, label
    from listing_media
    where listing_id = ${listingId}
    order by sort_order asc
  `;
  return rows as ListingMedia[];
}

export async function getAgentProfile(): Promise<AgentProfile | null> {
  const rows = await sql`select * from agent_profile limit 1`;
  return (rows[0] as AgentProfile) ?? null;
}
