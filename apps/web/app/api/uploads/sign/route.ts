import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@emlak/db/server";

export const dynamic = "force-dynamic";

const BUCKET = "property-media";
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const body = z.object({
  property_id: z.string().uuid(),
  content_type: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
});

/**
 * FR-6: returns a short-lived signed upload URL for a property photo.
 * The object is keyed under {agent_id}/{property_id}/ so storage RLS confines
 * each agent to their own prefix. Auth required; property must belong to caller.
 */
export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  // Ownership check (RLS also blocks, but fail fast + clearly).
  const { data: prop } = await supabase
    .from("properties")
    .select("id")
    .eq("id", parsed.data.property_id)
    .eq("agent_id", user.id)
    .maybeSingle();
  if (!prop) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const ext = EXT[parsed.data.content_type];
  const key = `${user.id}/${parsed.data.property_id}/${crypto.randomUUID()}.${ext}`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUploadUrl(key);
  if (error || !data) {
    return NextResponse.json({ error: "sign failed" }, { status: 500 });
  }

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(key);

  return NextResponse.json({
    path: data.path,
    token: data.token,
    public_url: pub.publicUrl,
  });
}
