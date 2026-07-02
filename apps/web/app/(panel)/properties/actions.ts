"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { propertyInput, slugify, type PropertyInput } from "@emlak/schemas";
import { createServerSupabase } from "@emlak/db/server";

async function requireUser() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

function rand(n = 4) {
  return crypto.randomUUID().replace(/-/g, "").slice(0, n);
}

/**
 * Insert a property with a unique slug, retrying on slug collisions (which can
 * come from another tenant owning the same slug). Shared by createProperty and
 * createQuickDraft. Returns the new id.
 */
async function insertProperty(
  supabase: SupabaseClient,
  agentId: string,
  data: PropertyInput,
): Promise<string> {
  const base = slugify(data.title);
  let slug = base;

  for (let attempt = 0; attempt < 4; attempt++) {
    const { data: row, error } = await supabase
      .from("properties")
      .insert({ ...data, agent_id: agentId, slug })
      .select("id")
      .single();
    if (!error && row) return row.id as string;
    if (error?.code === "23505") {
      slug = `${base}-${rand()}`;
      continue;
    }
    throw new Error(error?.message ?? "İlan oluşturulamadı");
  }
  throw new Error("İlan oluşturulamadı: benzersiz bağlantı üretilemedi.");
}

export async function createProperty(input: PropertyInput) {
  const data = propertyInput.parse(input);
  const { supabase, user } = await requireUser();
  const id = await insertProperty(supabase, user.id, data);
  revalidatePath("/properties");
  redirect(`/properties/${id}`);
}

/**
 * One-tap draft for the capture flow: creates a minimal published-later draft
 * (only a title is required; type/status/currency default) and drops the agent
 * straight onto the capture screen. Listing details are filled in later.
 */
export async function createQuickDraft() {
  const { supabase, user } = await requireUser();
  const stamp = new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
  const data = propertyInput.parse({ title: `Yeni çekim — ${stamp}` });
  const id = await insertProperty(supabase, user.id, data);
  revalidatePath("/properties");
  redirect(`/capture/${id}`);
}

export async function updateProperty(id: string, input: PropertyInput) {
  const parsed = propertyInput.parse(input);
  // Publish state is managed by setPublish(), never by the edit form.
  const { status: _status, ...data } = parsed;
  const { supabase } = await requireUser();

  const { data: row, error } = await supabase
    .from("properties")
    .update(data)
    .eq("id", id)
    .select("slug")
    .single();
  if (error) throw new Error(error.message);

  revalidatePath("/properties");
  revalidatePath(`/properties/${id}`);
  if (row?.slug) revalidatePath(`/p/${row.slug}`);
  return { ok: true };
}

export async function setPublish(id: string, publish: boolean) {
  const { supabase } = await requireUser();
  const { data: row, error } = await supabase
    .from("properties")
    .update({ status: publish ? "published" : "draft" })
    .eq("id", id)
    .select("slug")
    .single();
  if (error) throw new Error(error.message);

  revalidatePath("/properties");
  revalidatePath(`/properties/${id}`);
  if (row?.slug) revalidatePath(`/p/${row.slug}`);
  return { ok: true };
}

export async function deleteProperty(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/properties");
  redirect("/properties");
}

// --- Media ------------------------------------------------------------------

export async function addMedia(propertyId: string, url: string) {
  const { supabase, user } = await requireUser();
  const { count } = await supabase
    .from("property_media")
    .select("*", { count: "exact", head: true })
    .eq("property_id", propertyId);

  const { error } = await supabase.from("property_media").insert({
    property_id: propertyId,
    agent_id: user.id,
    kind: "photo",
    url,
    sort_order: count ?? 0,
  });
  if (error) throw new Error(error.message);

  // First photo becomes the cover automatically.
  if ((count ?? 0) === 0) {
    await supabase.from("properties").update({ cover_url: url }).eq("id", propertyId);
  }
  revalidatePath(`/properties/${propertyId}`);
  return { ok: true };
}

export async function removeMedia(propertyId: string, mediaId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("property_media")
    .delete()
    .eq("id", mediaId);
  if (error) throw new Error(error.message);
  revalidatePath(`/properties/${propertyId}`);
  return { ok: true };
}

export async function setCover(propertyId: string, url: string) {
  const { supabase } = await requireUser();
  const { data: row, error } = await supabase
    .from("properties")
    .update({ cover_url: url })
    .eq("id", propertyId)
    .select("slug")
    .single();
  if (error) throw new Error(error.message);
  revalidatePath(`/properties/${propertyId}`);
  if (row?.slug) revalidatePath(`/p/${row.slug}`);
  return { ok: true };
}
