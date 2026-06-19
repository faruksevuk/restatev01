"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/neon/db";
import { requireAdmin } from "@/lib/auth/guard";
import { uploadObject, publicUrl } from "@/lib/s3/client";

function refresh() {
  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
}

export async function updateAgentProfile(formData: FormData) {
  await requireAdmin();
  const g = (k: string) => String(formData.get(k) ?? "").trim();
  const socials = {
    instagram: g("instagram") || null,
    linkedin: g("linkedin") || null,
  };
  const bio = {
    tr: g("bio_tr"),
    en: g("bio_en"),
    ar: g("bio_ar"),
    ru: g("bio_ru"),
  };
  await sql`
    update agent_profile set
      name = ${g("name")}, title = ${g("title") || null}, phone = ${g("phone") || null},
      whatsapp = ${g("whatsapp") || null}, email = ${g("email") || null},
      socials = ${JSON.stringify(socials)}::jsonb, bio = ${JSON.stringify(bio)}::jsonb,
      updated_at = now()`;
  refresh();
}

export async function uploadAgentPhoto(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const key = `agent/${crypto.randomUUID()}.${ext}`;
  await uploadObject(key, buf, file.type || "image/jpeg");
  await sql`update agent_profile set photo_url = ${publicUrl(key)}, updated_at = now()`;
  refresh();
}
