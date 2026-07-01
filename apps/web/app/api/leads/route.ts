import { NextResponse } from "next/server";
import { leadInput } from "@emlak/schemas";
import { createPublicClient } from "@emlak/db/public";

export const dynamic = "force-dynamic";

// Best-effort in-memory rate limit (per instance): 5 submissions / 10 min / IP.
const HITS = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX = 5;

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (HITS.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  HITS.set(ip, recent);
  return recent.length > MAX;
}

async function notifyAgent(propertyId: string, name: string, phone: string, message: string | null, title: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return; // email notification dormant until configured
  const supabase = createPublicClient();
  const { data: email } = await supabase.rpc("agent_email_for_property", {
    p_property_id: propertyId,
  });
  if (!email) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? "emlak <onboarding@resend.dev>",
      to: [email],
      subject: `Yeni talep · ${title}`,
      text: `İlanınıza yeni bir talep geldi.\n\nAd: ${name}\nTelefon: ${phone}\nMesaj: ${message ?? "-"}`,
    }),
  }).catch(() => {});
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const parsed = leadInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "invalid" },
      { status: 400 },
    );
  }

  const supabase = createPublicClient();

  // Resolve the owning agent from the PUBLISHED property (RLS + explicit check).
  const { data: prop } = await supabase
    .from("properties")
    .select("agent_id, title")
    .eq("id", parsed.data.property_id)
    .eq("status", "published")
    .maybeSingle();
  if (!prop) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { error } = await supabase.from("leads").insert({
    property_id: parsed.data.property_id,
    agent_id: prop.agent_id,
    name: parsed.data.name,
    phone: parsed.data.phone,
    message: parsed.data.message ?? null,
    kvkk_consent: parsed.data.kvkk_consent,
  });
  if (error) {
    return NextResponse.json({ error: "insert_failed" }, { status: 500 });
  }

  // Fire-and-forget: analytics event + agent notification.
  await supabase.from("analytics_events").insert({
    type: "lead",
    property_id: parsed.data.property_id,
    agent_id: prop.agent_id,
    meta: {} as never,
  });
  await notifyAgent(
    parsed.data.property_id,
    parsed.data.name,
    parsed.data.phone,
    parsed.data.message ?? null,
    prop.title,
  );

  return NextResponse.json({ ok: true });
}
