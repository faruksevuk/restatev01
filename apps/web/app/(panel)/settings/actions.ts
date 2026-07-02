"use server";

import { revalidatePath } from "next/cache";
import { agentProfileInput } from "@emlak/schemas";
import { createServerSupabase } from "@emlak/db/server";

export type ProfileState = { error?: string; ok?: boolean };

/** "" → null so optional text fields clear cleanly. */
function s(v: FormDataEntryValue | null): string | null {
  const t = typeof v === "string" ? v.trim() : "";
  return t === "" ? null : t;
}

export async function updateProfile(
  _prev: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const parsed = agentProfileInput.safeParse({
    full_name: formData.get("full_name"),
    phone: s(formData.get("phone")),
    whatsapp: s(formData.get("whatsapp")),
    agency_name: s(formData.get("agency_name")),
    bio: s(formData.get("bio")),
    tagline: s(formData.get("tagline")),
    brand_color: s(formData.get("brand_color")),
    logo_url: s(formData.get("logo_url")),
    banner_url: s(formData.get("banner_url")),
    instagram: s(formData.get("instagram")),
    website_url: s(formData.get("website_url")),
    regions: s(formData.get("regions")),
    experience_years: s(formData.get("experience_years")),
    cert_myk: formData.get("cert_myk") === "1",
    cert_yetki: formData.get("cert_yetki") === "1",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Geçersiz form" };
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Oturum bulunamadı." };

  // RLS ensures an agent can only update their own row.
  const { error } = await supabase
    .from("agents")
    .update(parsed.data)
    .eq("id", user.id);

  if (error) return { error: "Kaydedilemedi. Lütfen tekrar deneyin." };

  revalidatePath("/settings");
  // The public brand surfaces read these fields.
  revalidatePath("/a/[slug]", "page");
  return { ok: true };
}
