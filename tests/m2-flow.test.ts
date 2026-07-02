import { describe, it, expect, beforeAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { propertyInput, slugify } from "@emlak/schemas";

const URL = process.env.SUPABASE_URL!;
const ANON = process.env.SUPABASE_ANON_KEY!;
const PASSWORD = "test12345";
const A_PUBLISHED_SLUG = "deniz-manzarali-3-1-kadikoy";
const A_DRAFT_SLUG = "taslak-ofis-a";
const MARK = `TEST-${Math.random().toString(36).slice(2, 8)}`;

function anon(): SupabaseClient {
  return createClient(URL, ANON, { auth: { persistSession: false } });
}
async function signInA(): Promise<SupabaseClient> {
  const c = anon();
  const { error } = await c.auth.signInWithPassword({
    email: "agent-a@test.emlak",
    password: PASSWORD,
  });
  if (error) throw error;
  return c;
}

let publishedId = "";
let publishedAgent = "";
let draftId = "";
let agentA: SupabaseClient;

beforeAll(async () => {
  const { data: pub } = await anon()
    .from("properties")
    .select("id, agent_id")
    .eq("slug", A_PUBLISHED_SLUG)
    .single();
  publishedId = pub!.id;
  publishedAgent = pub!.agent_id;

  agentA = await signInA();
  const { data: draft } = await agentA
    .from("properties")
    .select("id")
    .eq("slug", A_DRAFT_SLUG)
    .single();
  draftId = draft!.id;
});

describe("FR-8 · lead capture + RLS", () => {
  it("public CAN submit a lead for a published property; owner sees it", async () => {
    const ins = await anon().from("leads").insert({
      property_id: publishedId,
      agent_id: publishedAgent,
      name: `${MARK} Aday`,
      phone: "+90 555 000 00 00",
      kvkk_consent: true,
    });
    expect(ins.error).toBeNull();

    const { data: seen } = await agentA
      .from("leads")
      .select("id, name")
      .eq("property_id", publishedId)
      .eq("name", `${MARK} Aday`);
    expect(seen?.length).toBe(1);

    // cleanup (owner delete)
    await agentA.from("leads").delete().eq("name", `${MARK} Aday`);
  });

  it("public CANNOT submit a lead for a DRAFT property (RLS with_check)", async () => {
    const ins = await anon().from("leads").insert({
      property_id: draftId,
      agent_id: publishedAgent,
      name: `${MARK} Draft`,
      phone: "+90 555 111 11 11",
      kvkk_consent: true,
    });
    expect(ins.error).not.toBeNull();
  });
});

describe("capture · quick-draft insert (mirrors createQuickDraft)", () => {
  it("agent inserts a minimal draft; schema defaults applied; cleans up", async () => {
    const {
      data: { user },
    } = await agentA.auth.getUser();
    // Same path as insertProperty(): parse {title} → defaults, then insert.
    const data = propertyInput.parse({ title: `${MARK} Hızlı taslak` });
    const slug = `${slugify(data.title)}-${MARK.toLowerCase()}`;
    const ins = await agentA
      .from("properties")
      .insert({ ...data, agent_id: user!.id, slug })
      .select("id, type, status, currency")
      .single();
    expect(ins.error).toBeNull();
    expect(ins.data?.type).toBe("konut");
    expect(ins.data?.status).toBe("draft");
    expect(ins.data?.currency).toBe("TRY");

    await agentA.from("properties").delete().eq("id", ins.data!.id);
  });
});

describe("FR-10 · analytics events", () => {
  it("a page_view for a published property is recorded and owner can read it", async () => {
    const ins = await anon().from("analytics_events").insert({
      type: "page_view",
      property_id: publishedId,
      agent_id: publishedAgent,
      meta: { mark: MARK },
    });
    expect(ins.error).toBeNull();

    const { count } = await agentA
      .from("analytics_events")
      .select("*", { count: "exact", head: true })
      .eq("property_id", publishedId)
      .eq("type", "page_view");
    expect((count ?? 0) >= 1).toBe(true);

    await agentA
      .from("analytics_events")
      .delete()
      .eq("meta->>mark", MARK);
  });

  it("public cannot read analytics rows", async () => {
    const { data } = await anon().from("analytics_events").select("id");
    expect(data ?? []).toEqual([]);
  });
});
