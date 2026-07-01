import { NextResponse } from "next/server";
import { analyticsEventInput } from "@emlak/schemas";
import { createPublicClient } from "@emlak/db/public";
import { rateLimited, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * FR-10: public analytics ingest. Emits page_view / tour_open / share (lead is
 * emitted server-side on lead insert). agent_id is resolved from the property so
 * the owner can query their own analytics under RLS.
 */
export async function POST(request: Request) {
  // Generous cap — analytics is high-volume but shouldn't be a spam vector.
  if (rateLimited(`events:${clientIp(request)}`, 120, 60 * 1000)) {
    return NextResponse.json({ ok: true }); // silently drop excess, never error
  }

  const parsed = analyticsEventInput.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const supabase = createPublicClient();

  let agentId: string | null = null;
  if (parsed.data.property_id) {
    const { data: prop } = await supabase
      .from("properties")
      .select("agent_id")
      .eq("id", parsed.data.property_id)
      .eq("status", "published")
      .maybeSingle();
    if (!prop) {
      // Ignore events for unknown/unpublished properties (no error surfaced).
      return NextResponse.json({ ok: true });
    }
    agentId = prop.agent_id;
  }

  await supabase.from("analytics_events").insert({
    type: parsed.data.type,
    property_id: parsed.data.property_id ?? null,
    agent_id: agentId,
    meta: (parsed.data.meta ?? {}) as never,
  });

  return NextResponse.json({ ok: true });
}
