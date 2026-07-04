"use server";

import { z } from "zod";
import { sql } from "@/lib/neon/db";
import { notifyAgent } from "@/lib/email/notify";
import { getBusyIntervals } from "@/lib/booking";
import { APPOINTMENT_TYPES, istanbulSlotMs, weekdayOf, WORK_DAYS } from "@/lib/scheduling";

const schema = z
  .object({
    type: z.enum(["consultation", "viewing"]),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^\d{2}:\d{2}$/),
    name: z.string().trim().min(2).max(120),
    email: z.union([z.string().trim().email(), z.literal("")]).optional(),
    phone: z.string().trim().max(40).optional(),
    message: z.string().trim().max(2000).optional(),
    listingId: z.union([z.string().uuid(), z.literal("")]).optional(),
    locale: z.string().max(8).optional(),
    consent: z.literal("on"),
  })
  .refine((d) => Boolean(d.email) || Boolean(d.phone), {
    path: ["email"],
    message: "need_contact",
  });

export type BookingState = {
  ok?: boolean;
  error?: "form" | "conflict" | "server";
  fieldErrors?: Record<string, string>;
  at?: { date: string; time: string };
};

export async function bookAppointment(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  // Honeypot — pretend success so bots don't retry.
  if (String(formData.get("website") ?? "").trim() !== "") return { ok: true };

  const parsed = schema.safeParse({
    type: String(formData.get("type") ?? ""),
    date: String(formData.get("date") ?? ""),
    time: String(formData.get("time") ?? ""),
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    message: String(formData.get("message") ?? ""),
    listingId: String(formData.get("listingId") ?? ""),
    locale: String(formData.get("locale") ?? ""),
    consent: formData.get("consent") === "on" ? "on" : "",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!fieldErrors[k]) fieldErrors[k] = issue.message;
    }
    return { error: "form", fieldErrors };
  }

  const d = parsed.data;
  const durationMin = APPOINTMENT_TYPES[d.type].durationMin;
  const startMs = istanbulSlotMs(d.date, d.time);
  const endMs = startMs + durationMin * 60_000;

  if (Number.isNaN(startMs) || !WORK_DAYS.includes(weekdayOf(d.date))) {
    return { error: "form" };
  }

  // Re-check availability server-side (client list may be stale).
  const busy = await getBusyIntervals();
  const clash = busy.some((b) => startMs < b.end && b.start < endMs);
  if (clash || startMs < Date.now()) return { error: "conflict" };

  const purpose =
    d.type === "viewing" ? "Property viewing (2h)" : "Consultation (1h)";
  const intent = d.type === "viewing" ? "viewing" : "consultation";
  const iso = new Date(startMs).toISOString();

  try {
    const leadRows = await sql`
      insert into leads
        (listing_id, name, email, phone, message, locale, intent, source, status, preferred_date)
      values
        (${d.listingId || null}, ${d.name}, ${d.email || null}, ${d.phone || null},
         ${d.message || null}, ${d.locale || null}, ${intent}, 'booking', 'new', ${d.date})
      returning id`;
    const leadId = leadRows[0].id as string;
    await sql`
      insert into viewings (lead_id, listing_id, scheduled_at, notes, status)
      values (${leadId}, ${d.listingId || null}, ${iso}, ${`${purpose} — ${d.name}`}, 'scheduled')`;

    await notifyAgent({
      name: d.name,
      email: d.email || "",
      phone: d.phone || "",
      message: `Appointment: ${purpose} on ${d.date} at ${d.time}. ${d.message || ""}`.trim(),
      intent,
      listingId: d.listingId || "",
      locale: d.locale || "",
      preferredDate: d.date,
      consent: d.consent,
    }).catch(() => {});

    return { ok: true, at: { date: d.date, time: d.time } };
  } catch {
    return { error: "server" };
  }
}
