import { describe, it, expect } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.SUPABASE_URL!;
const ANON = process.env.SUPABASE_ANON_KEY!;

function anon(): SupabaseClient {
  return createClient(URL, ANON, { auth: { persistSession: false } });
}
async function signInA(): Promise<SupabaseClient> {
  const c = anon();
  const { error } = await c.auth.signInWithPassword({
    email: "agent-a@test.emlak",
    password: "test12345",
  });
  if (error) throw error;
  return c;
}

describe("FR-3 · jobs are owner-only (no public leak)", () => {
  it("anonymous visitors cannot read any jobs", async () => {
    const { data } = await anon().from("jobs").select("id");
    expect(data ?? []).toEqual([]);
  });

  it("an agent can read only their own jobs", async () => {
    const a = await signInA();
    const { data } = await a.from("jobs").select("id, agent_id");
    // Every visible job belongs to agent A.
    const others = (data ?? []).filter(
      (j) => j.agent_id !== "2e2457aa-1cfc-48f4-a364-dee6045ce8e0",
    );
    expect(others).toEqual([]);
  });

  it("public cannot invoke the worker-only claim_job RPC", async () => {
    const { error } = await anon().rpc("claim_job");
    expect(error).not.toBeNull(); // execute revoked from anon/authenticated
  });
});
