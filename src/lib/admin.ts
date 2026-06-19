import "server-only";
import { sql } from "@/lib/neon/db";

export type AdminLead = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  message: string | null;
  status: string;
  intent: string;
  locale: string | null;
  listing_id: string | null;
  created_at: string;
  done_at: string | null;
};

export type AdminViewing = {
  id: string;
  listing_id: string | null;
  scheduled_at: string;
  notes: string | null;
  status: string;
};

export type AdminListingRow = {
  id: string;
  slug: string;
  status: string;
  property_type: string;
  transaction_type: string;
  price: number | null;
  currency: string;
  city: string | null;
  title: string;
};

export async function getDashboardStats() {
  const listingRows = await sql`
    select
      count(*)::int as total,
      count(*) filter (where status = 'published')::int as published,
      count(*) filter (where status = 'draft')::int as draft,
      count(*) filter (where status in ('sold','reserved'))::int as closed
    from listings`;
  const leadRows = await sql`
    select
      count(*)::int as total,
      count(*) filter (where status = 'new')::int as fresh
    from leads`;
  const viewingRows = await sql`
    select count(*)::int as upcoming from viewings where scheduled_at >= now()`;
  return {
    listings: listingRows[0] as {
      total: number;
      published: number;
      draft: number;
      closed: number;
    },
    leads: leadRows[0] as { total: number; fresh: number },
    viewings: viewingRows[0] as { upcoming: number },
  };
}

export async function getLeads(): Promise<AdminLead[]> {
  // Finished leads are removed 24h after being marked done.
  await sql`
    delete from leads
    where status = 'done' and done_at is not null and done_at < now() - interval '24 hours'`;
  const rows = await sql`
    select id, name, email, phone, message, status, intent, locale, listing_id, created_at, done_at
    from leads
    order by created_at desc`;
  return rows as AdminLead[];
}

export async function getViewings(): Promise<AdminViewing[]> {
  const rows = await sql`
    select id, listing_id, scheduled_at, notes, status
    from viewings
    order by scheduled_at asc`;
  return rows as AdminViewing[];
}

export type EditableListing = {
  id: string;
  slug: string;
  status: string;
  transaction_type: string;
  property_type: string;
  city: string | null;
  price: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area_m2: number | null;
  lat: number | null;
  lng: number | null;
  ada_no: string | null;
  parsel_no: string | null;
  cover_image: string | null;
  translations: Record<
    string,
    { title: string | null; description: string | null; neighborhood_blurb: string | null }
  >;
};

export async function getListingForEdit(
  id: string,
): Promise<EditableListing | null> {
  const rows = await sql`
    select id, slug, status, transaction_type, property_type, city,
           price::float8 as price, bedrooms, bathrooms, area_m2::float8 as area_m2,
           lat, lng, ada_no, parsel_no, cover_image
    from listings where id = ${id}`;
  if (!rows[0]) return null;
  const trs = await sql`
    select locale, title, description, neighborhood_blurb
    from listing_translations where listing_id = ${id}`;
  const translations: EditableListing["translations"] = {};
  for (const tr of trs as { locale: string; title: string | null; description: string | null; neighborhood_blurb: string | null }[]) {
    translations[tr.locale] = {
      title: tr.title,
      description: tr.description,
      neighborhood_blurb: tr.neighborhood_blurb,
    };
  }
  return { ...(rows[0] as Omit<EditableListing, "translations">), translations };
}

export async function getAdminListings(): Promise<AdminListingRow[]> {
  const rows = await sql`
    select l.id, l.slug, l.status, l.property_type, l.transaction_type,
           l.price::float8 as price, l.currency, l.city,
           coalesce(t.title, l.slug) as title
    from listings l
    left join listing_translations t on t.listing_id = l.id and t.locale = 'en'
    order by l.created_at desc`;
  return rows as AdminListingRow[];
}
