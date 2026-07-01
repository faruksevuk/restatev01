import { NextResponse } from "next/server";
import { createServerSupabase } from "@emlak/db/server";

// Always run fresh — this is a liveness/DB-connectivity probe.
export const dynamic = "force-dynamic";

/**
 * M0 health probe. Proves the web app is live AND can reach Supabase.
 * Round-trips the public.health() RPC with the anon key (no service role).
 */
export async function GET() {
  const startedAt = Date.now();

  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.rpc("health");

    if (error) {
      return NextResponse.json(
        { status: "error", db: "down", reason: error.message },
        { status: 503 },
      );
    }

    return NextResponse.json({
      status: "ok",
      db: data === "ok" ? "up" : "unexpected",
      latency_ms: Date.now() - startedAt,
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        db: "unreachable",
        reason: err instanceof Error ? err.message : "unknown",
      },
      { status: 503 },
    );
  }
}
