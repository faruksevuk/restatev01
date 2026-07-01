import { describe, it, expect, beforeAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.SUPABASE_URL!;
const ANON = process.env.SUPABASE_ANON_KEY!;
const A_PUBLISHED_SLUG = "deniz-manzarali-3-1-kadikoy";
const FAKE_AGENT = "00000000-0000-0000-0000-000000000000";

function anon(): SupabaseClient {
  return createClient(URL, ANON, { auth: { persistSession: false } });
}

let propId = "";
let ownerId = "";

beforeAll(async () => {
  const { data } = await anon()
    .from("properties")
    .select("id, agent_id")
    .eq("slug", A_PUBLISHED_SLUG)
    .single();
  propId = data!.id;
  ownerId = data!.agent_id;
});

describe("review-fix: analytics forgery blocked (F1)", () => {
  it("anon CANNOT insert analytics with a mismatched agent_id", async () => {
    const { error } = await anon().from("analytics_events").insert({
      type: "page_view",
      property_id: propId,
      agent_id: FAKE_AGENT,
    });
    expect(error).not.toBeNull();
  });

  it("anon CAN still insert a correctly-attributed event (no regression)", async () => {
    const mark = `t${Math.random().toString(36).slice(2, 8)}`;
    const { error } = await anon().from("analytics_events").insert({
      type: "page_view",
      property_id: propId,
      agent_id: ownerId,
      meta: { mark },
    });
    expect(error).toBeNull();
    // best-effort cleanup as owner
    const a = anon();
    await a.auth.signInWithPassword({
      email: "agent-a@test.emlak",
      password: "test12345",
    });
    await a.from("analytics_events").delete().eq("meta->>mark", mark);
  });
});

describe("review-fix: email harvest RPC revoked (F2)", () => {
  it("anon CANNOT call agent_email_for_property", async () => {
    const { error } = await anon().rpc("agent_email_for_property", {
      p_property_id: propId,
    });
    expect(error).not.toBeNull();
  });
});

describe("review-fix: KVKK consent enforced at RLS (F12)", () => {
  it("anon CANNOT insert a lead with kvkk_consent = false", async () => {
    const { error } = await anon().from("leads").insert({
      property_id: propId,
      agent_id: ownerId,
      name: "No Consent",
      phone: "+90 555 000 00 00",
      kvkk_consent: false,
    });
    expect(error).not.toBeNull();
  });
});
