"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sql } from "@/lib/neon/db";
import { requireAdmin } from "@/lib/auth/guard";

const LOCALES = ["tr", "en", "ar", "ru"] as const;

const schema = z.object({
  slug: z.string().trim().min(1),
  status: z.enum(["draft", "published", "sold", "reserved"]),
  transaction_type: z.enum(["sale", "rent"]),
  property_type: z.enum([
    "apartment",
    "villa",
    "land",
    "commercial",
    "building",
    "office",
  ]),
  city: z.string().trim().optional(),
  price: z.coerce.number().nonnegative().optional(),
  bedrooms: z.coerce.number().int().nonnegative().optional(),
  bathrooms: z.coerce.number().int().nonnegative().optional(),
  area_m2: z.coerce.number().nonnegative().optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  ada_no: z.string().trim().optional(),
  parsel_no: z.string().trim().optional(),
});

function parse(formData: FormData) {
  const get = (k: string) => {
    const v = formData.get(k);
    return v === null || v === "" ? undefined : String(v);
  };
  return schema.parse({
    slug: get("slug"),
    status: get("status"),
    transaction_type: get("transaction_type"),
    property_type: get("property_type"),
    city: get("city"),
    price: get("price"),
    bedrooms: get("bedrooms"),
    bathrooms: get("bathrooms"),
    area_m2: get("area_m2"),
    lat: get("lat"),
    lng: get("lng"),
    ada_no: get("ada_no"),
    parsel_no: get("parsel_no"),
  });
}

async function saveTranslations(id: string, slug: string, formData: FormData) {
  for (const loc of LOCALES) {
    const title = String(formData.get(`title_${loc}`) ?? "").trim() || null;
    const description =
      String(formData.get(`description_${loc}`) ?? "").trim() || null;
    const neighborhood =
      String(formData.get(`neighborhood_${loc}`) ?? "").trim() || null;
    await sql`
      insert into listing_translations (listing_id, locale, title, description, neighborhood_blurb, slug)
      values (${id}, ${loc}, ${title}, ${description}, ${neighborhood}, ${slug})
      on conflict (listing_id, locale) do update
        set title = excluded.title,
            description = excluded.description,
            neighborhood_blurb = excluded.neighborhood_blurb`;
  }
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

export async function createListing(formData: FormData) {
  await requireAdmin();
  const d = parse(formData);
  const rows = await sql`
    insert into listings
      (slug, status, transaction_type, property_type, city, price, currency,
       bedrooms, bathrooms, area_m2, lat, lng, ada_no, parsel_no)
    values
      (${d.slug}, ${d.status}, ${d.transaction_type}, ${d.property_type}, ${d.city ?? null},
       ${d.price ?? null}, 'USD', ${d.bedrooms ?? null}, ${d.bathrooms ?? null},
       ${d.area_m2 ?? null}, ${d.lat ?? null}, ${d.lng ?? null},
       ${d.ada_no || null}, ${d.parsel_no || null})
    returning id`;
  await saveTranslations(rows[0].id as string, d.slug, formData);
  revalidateAll();
  redirect("/admin/listings");
}

export async function updateListing(id: string, formData: FormData) {
  await requireAdmin();
  const d = parse(formData);
  await sql`
    update listings set
      slug = ${d.slug}, status = ${d.status}, transaction_type = ${d.transaction_type},
      property_type = ${d.property_type}, city = ${d.city ?? null}, price = ${d.price ?? null},
      bedrooms = ${d.bedrooms ?? null}, bathrooms = ${d.bathrooms ?? null},
      area_m2 = ${d.area_m2 ?? null}, lat = ${d.lat ?? null}, lng = ${d.lng ?? null},
      ada_no = ${d.ada_no || null}, parsel_no = ${d.parsel_no || null},
      updated_at = now()
    where id = ${id}`;
  await saveTranslations(id, d.slug, formData);
  revalidateAll();
  redirect("/admin/listings");
}

export async function deleteListing(id: string) {
  await requireAdmin();
  await sql`delete from listings where id = ${id}`;
  revalidateAll();
  redirect("/admin/listings");
}
