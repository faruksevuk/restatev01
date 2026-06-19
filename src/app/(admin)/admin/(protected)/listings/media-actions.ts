"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/neon/db";
import { requireAdmin } from "@/lib/auth/guard";
import { uploadObject, publicUrl } from "@/lib/s3/client";

function refresh(listingId: string) {
  revalidatePath(`/admin/listings/${listingId}`);
  revalidatePath("/", "layout");
}

export async function uploadMedia(listingId: string, formData: FormData) {
  await requireAdmin();
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const key = `images/${crypto.randomUUID()}.${ext}`;
  await uploadObject(key, buf, file.type || "image/jpeg");
  const url = publicUrl(key);
  const rows = await sql`
    select coalesce(max(sort_order), -1) as max from listing_media where listing_id = ${listingId}`;
  const next = (rows[0].max as number) + 1;
  await sql`
    insert into listing_media (listing_id, type, url, sort_order)
    values (${listingId}, 'image', ${url}, ${next})`;
  // First photo becomes the cover automatically.
  await sql`
    update listings set cover_image = coalesce(cover_image, ${url}) where id = ${listingId}`;
  refresh(listingId);
}

export async function deleteMedia(listingId: string, mediaId: string) {
  await requireAdmin();
  await sql`delete from listing_media where id = ${mediaId}`;
  refresh(listingId);
}

export async function setCover(listingId: string, url: string) {
  await requireAdmin();
  await sql`update listings set cover_image = ${url} where id = ${listingId}`;
  refresh(listingId);
}

export async function setMediaLabel(
  listingId: string,
  mediaId: string,
  formData: FormData,
) {
  await requireAdmin();
  const label = String(formData.get("label") ?? "").trim() || null;
  await sql`update listing_media set label = ${label} where id = ${mediaId}`;
  refresh(listingId);
}
