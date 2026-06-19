import "server-only";
import type { LeadInput } from "@/lib/validation/lead-schema";

// Notify the agent of a new lead. Uses Resend when RESEND_API_KEY is set;
// otherwise logs (local/dev). The provider key is added at the deploy step.
export async function notifyAgent(lead: LeadInput): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const contact = lead.email || lead.phone || "-";

  if (!key) {
    console.log(
      `[lead] ${lead.intent} from ${lead.name} (${contact}) — Resend not configured; logged only.`,
    );
    return;
  }

  const { Resend } = await import("resend");
  const resend = new Resend(key);
  await resend.emails.send({
    from: process.env.LEAD_FROM_EMAIL ?? "Leads <onboarding@resend.dev>",
    to: process.env.LEAD_NOTIFY_EMAIL ?? "delivered@resend.dev",
    subject: `New ${lead.intent.replace(/_/g, " ")} lead — ${lead.name}`,
    text: [
      `Name: ${lead.name}`,
      `Email: ${lead.email || "-"}`,
      `Phone: ${lead.phone || "-"}`,
      `Intent: ${lead.intent}`,
      `Preferred date: ${lead.preferredDate || "-"}`,
      `Locale: ${lead.locale || "-"}`,
      `Message: ${lead.message || "-"}`,
    ].join("\n"),
  });
}
