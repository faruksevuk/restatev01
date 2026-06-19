"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/neon/db";
import { requireAdmin } from "@/lib/auth/guard";

function refresh() {
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function createLead(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const email = String(formData.get("email") ?? "").trim() || null;
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const message = String(formData.get("message") ?? "").trim() || null;
  const intent = String(formData.get("intent") ?? "viewing");
  const status = String(formData.get("status") ?? "new");
  await sql`
    insert into leads (name, email, phone, message, intent, status, source)
    values (${name}, ${email}, ${phone}, ${message}, ${intent}, ${status}, 'manual')`;
  refresh();
}

export async function moveLead(id: string, formData: FormData) {
  await requireAdmin();
  const status = String(formData.get("status") ?? "new");
  // Stamp done_at when finishing (drives the 24h auto-removal); clear it otherwise.
  await sql`
    update leads
    set status = ${status},
        done_at = case when ${status} = 'done' then now() else null end
    where id = ${id}`;
  refresh();
}

export async function deleteLead(id: string) {
  await requireAdmin();
  await sql`delete from leads where id = ${id}`;
  refresh();
}
