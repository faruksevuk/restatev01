import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@emlak/db/server";
import { rateLimited } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const body = z.object({
  property_id: z.string().uuid(),
  source_video_path: z.string().min(1),
});

/**
 * FR-3: create a splat job for an uploaded capture video. The job is queued;
 * the GPU worker claims it (claim_job) and drives the async pipeline. Only one
 * active (non-terminal) job per property.
 */
export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // 20 tour jobs / hour / agent (GPU is expensive).
  if (rateLimited(`jobs:${user.id}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const { data: prop } = await supabase
    .from("properties")
    .select("id")
    .eq("id", parsed.data.property_id)
    .eq("agent_id", user.id)
    .maybeSingle();
  if (!prop) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  // The source video must live under the caller's OWN storage prefix for THIS
  // property — the sign route always keys objects as {agent_id}/{property_id}/…
  // Without this, a client could point the service-role worker (which bypasses
  // storage RLS) at another agent's private raw video and have it rendered into
  // a tour they own. Pin to the exact prefix to close that hole.
  if (
    !parsed.data.source_video_path.startsWith(
      `${user.id}/${parsed.data.property_id}/`,
    )
  ) {
    return NextResponse.json({ error: "invalid path" }, { status: 400 });
  }

  // Avoid duplicate in-flight jobs for the same property.
  const { data: active } = await supabase
    .from("jobs")
    .select("id")
    .eq("property_id", parsed.data.property_id)
    .not("state", "in", "(ready,failed)")
    .maybeSingle();
  if (active) {
    return NextResponse.json(
      { error: "already_processing", job_id: active.id },
      { status: 409 },
    );
  }

  const { data: job, error } = await supabase
    .from("jobs")
    .insert({
      property_id: parsed.data.property_id,
      agent_id: user.id,
      kind: "splat",
      state: "queued",
      source_video_url: parsed.data.source_video_path,
    })
    .select("id, state")
    .single();
  if (error) {
    // Concurrent request lost the race to the partial unique index.
    if (error.code === "23505") {
      return NextResponse.json({ error: "already_processing" }, { status: 409 });
    }
    return NextResponse.json({ error: "create_failed" }, { status: 500 });
  }

  return NextResponse.json({ job });
}
