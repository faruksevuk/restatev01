"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/neon/db";
import { requireAdmin } from "@/lib/auth/guard";
import { istanbulInstant } from "@/lib/scheduling";

function refresh() {
  revalidatePath("/admin/calendar");
  revalidatePath("/admin");
}

export async function createViewing(formData: FormData) {
  await requireAdmin();
  const raw = String(formData.get("scheduled_at") ?? "");
  if (!raw) return;
  const scheduled = istanbulInstant(raw);
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const listingId = String(formData.get("listing_id") ?? "") || null;
  await sql`
    insert into viewings (scheduled_at, notes, listing_id, status)
    values (${scheduled}, ${notes}, ${listingId}, 'scheduled')`;
  refresh();
}

export async function updateViewing(id: string, formData: FormData) {
  await requireAdmin();
  const raw = String(formData.get("scheduled_at") ?? "");
  if (!raw) return;
  const scheduled = istanbulInstant(raw);
  const notes = String(formData.get("notes") ?? "").trim() || null;
  await sql`update viewings set scheduled_at = ${scheduled}, notes = ${notes} where id = ${id}`;
  refresh();
}

export async function deleteViewing(id: string) {
  await requireAdmin();
  await sql`delete from viewings where id = ${id}`;
  refresh();
}
