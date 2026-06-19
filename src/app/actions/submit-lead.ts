"use server";

import { sql } from "@/lib/neon/db";
import { leadSchema } from "@/lib/validation/lead-schema";
import { notifyAgent } from "@/lib/email/notify";

export type LeadFormState = {
  ok?: boolean;
  error?: "form" | "server";
  fieldErrors?: Record<string, string>;
};

export async function submitLead(
  _prev: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  // Honeypot — bots fill this hidden field; pretend success so they don't retry.
  if (String(formData.get("website") ?? "").trim() !== "") {
    return { ok: true };
  }

  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    message: String(formData.get("message") ?? ""),
    intent: String(formData.get("intent") ?? "viewing"),
    listingId: String(formData.get("listingId") ?? ""),
    locale: String(formData.get("locale") ?? ""),
    preferredDate: String(formData.get("preferredDate") ?? ""),
    consent: formData.get("consent") === "on" ? "on" : "",
  };

  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!fieldErrors[k]) fieldErrors[k] = issue.message;
    }
    return { error: "form", fieldErrors };
  }

  const d = parsed.data;
  try {
    await sql`
      insert into leads
        (listing_id, name, email, phone, message, locale, intent, source, status, preferred_date)
      values
        (${d.listingId || null}, ${d.name}, ${d.email || null}, ${d.phone || null},
         ${d.message || null}, ${d.locale || null}, ${d.intent}, 'form', 'new',
         ${d.preferredDate || null})
    `;
    await notifyAgent(d).catch(() => {});
    return { ok: true };
  } catch {
    return { error: "server" };
  }
}
