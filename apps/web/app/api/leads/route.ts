import { NextResponse } from "next/server";
import { leadInput } from "@emlak/schemas";
import { createPublicClient } from "@emlak/db/public";
import { rateLimited, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// NOTE: agent email notification (Resend) is intentionally NOT done here. The
// web app has only the public anon key, and reading an agent's email requires
// elevated access (agent_email_for_property is now service_role-only). The lead
// lands in the agent's panel immediately; email notification will be delivered
// from a service-role context (worker / DB trigger + pg_net) — tracked for M-later.

export async function POST(request: Request) {
  // 5 lead submissions / 10 min / IP.
  if (rateLimited(`leads:${clientIp(request)}`, 5, 10 * 60 * 1000)) {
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
    .select("agent_id")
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

  // True fire-and-forget: a failed analytics write must never fail the lead.
  void supabase
    .from("analytics_events")
    .insert({
      type: "lead",
      property_id: parsed.data.property_id,
      agent_id: prop.agent_id,
      meta: {} as never,
    })
    .then(() => {}, () => {});

  return NextResponse.json({ ok: true });
}
