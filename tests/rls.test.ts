import { describe, it, expect } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.SUPABASE_URL!;
const ANON = process.env.SUPABASE_ANON_KEY!;
const PASSWORD = "test12345";

// Seeded fixtures (see M1 seed). Agent A owns a published + a draft; Agent B
// owns one published property.
const A_PUBLISHED_SLUG = "deniz-manzarali-3-1-kadikoy";
const A_DRAFT_SLUG = "taslak-ofis-a";

function anon(): SupabaseClient {
  return createClient(URL, ANON, { auth: { persistSession: false } });
}

async function signInAs(email: string): Promise<SupabaseClient> {
  const client = anon();
  const { error } = await client.auth.signInWithPassword({
    email,
    password: PASSWORD,
  });
  if (error) throw new Error(`sign-in failed for ${email}: ${error.message}`);
  return client;
}

describe("FR-1 · multi-tenant RLS isolation", () => {
  it("another agent's DRAFT is invisible (no leak across tenants)", async () => {
    const b = await signInAs("agent-b@test.emlak");
    const { data } = await b
      .from("properties")
      .select("id, slug, status")
      .eq("slug", A_DRAFT_SLUG);
    expect(data).toEqual([]); // Agent A's draft must not leak to Agent B
  });

  it("anonymous visitors cannot see ANY draft property", async () => {
    const { data } = await anon()
      .from("properties")
      .select("id")
      .eq("status", "draft");
    expect(data).toEqual([]);
  });

  it("an agent CANNOT update another agent's property (write blocked)", async () => {
    const b = await signInAs("agent-b@test.emlak");
    // A's published property is visible to B (published), but not writable.
    const { data: target } = await b
      .from("properties")
      .select("id")
      .eq("slug", A_PUBLISHED_SLUG)
      .single();
    expect(target?.id).toBeTruthy();

    const { data: updated } = await b
      .from("properties")
      .update({ title: "TENANT-BREACH" })
      .eq("id", target!.id)
      .select();
    expect(updated).toEqual([]); // RLS filters the row out → 0 rows updated
  });

  it("an agent CAN read and owns their own draft", async () => {
    const a = await signInAs("agent-a@test.emlak");
    const { data } = await a
      .from("properties")
      .select("status")
      .eq("slug", A_DRAFT_SLUG)
      .single();
    expect(data?.status).toBe("draft");
  });

  it("leads are owner-only on read (public cannot list them)", async () => {
    const { data } = await anon().from("leads").select("id");
    expect(data ?? []).toEqual([]);
  });
});

describe("FR-1 · panel property list is owner-scoped (app filter, not RLS)", () => {
  // The properties_select RLS policy is `status='published' OR agent_id=uid()`
  // so it deliberately exposes every published listing (it serves the public
  // site). The panel therefore MUST filter by agent_id, or one agent sees
  // another agent's listings in their own panel. This locks that contract.
  it("owner-filtered query returns ONLY the agent's own properties", async () => {
    const b = await signInAs("agent-b@test.emlak");
    const {
      data: { user },
    } = await b.auth.getUser();
    const { data } = await b
      .from("properties")
      .select("agent_id")
      .eq("agent_id", user!.id);
    expect((data ?? []).length).toBeGreaterThan(0);
    expect((data ?? []).every((r) => r.agent_id === user!.id)).toBe(true);
  });

  it("WITHOUT the owner filter, RLS still exposes another agent's published listing", async () => {
    const b = await signInAs("agent-b@test.emlak");
    const {
      data: { user },
    } = await b.auth.getUser();
    const { data } = await b.from("properties").select("agent_id, status");
    const foreign = (data ?? []).filter((r) => r.agent_id !== user!.id);
    // Proves the app-level filter is load-bearing (all foreign rows published).
    expect(foreign.length).toBeGreaterThan(0);
    expect(foreign.every((r) => r.status === "published")).toBe(true);
  });
});

describe("FR-1 · public /p/[slug] visibility (drives 404 vs 200)", () => {
  it("published-only query returns NULL for a draft slug → page 404s", async () => {
    const { data } = await anon()
      .from("properties")
      .select("id")
      .eq("slug", A_DRAFT_SLUG)
      .eq("status", "published")
      .maybeSingle();
    expect(data).toBeNull();
  });

  it("published-only query resolves a published slug → page renders", async () => {
    const { data } = await anon()
      .from("properties")
      .select("id, title")
      .eq("slug", A_PUBLISHED_SLUG)
      .eq("status", "published")
      .maybeSingle();
    expect(data?.title).toBe("Deniz Manzaralı 3+1 Daire");
  });
});
