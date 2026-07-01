"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabase } from "@emlak/db/server";

export type ProfileState = { error?: string; ok?: boolean };

const profile = z.object({
  full_name: z.string().min(2, "Ad Soyad giriniz").max(120),
  phone: z.string().max(30).optional().nullable(),
  agency_name: z.string().max(160).optional().nullable(),
  bio: z.string().max(1000).optional().nullable(),
});

export async function updateProfile(
  _prev: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const parsed = profile.safeParse({
    full_name: formData.get("full_name"),
    phone: formData.get("phone") || null,
    agency_name: formData.get("agency_name") || null,
    bio: formData.get("bio") || null,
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
  return { ok: true };
}
