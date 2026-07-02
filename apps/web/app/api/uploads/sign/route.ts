import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@emlak/db/server";

export const dynamic = "force-dynamic";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];

const body = z.object({
  // property_id is required for property buckets; omitted for agent-logos.
  property_id: z.string().uuid().optional(),
  content_type: z.string(),
  bucket: z
    .enum(["property-media", "raw-videos", "agent-logos"])
    .default("property-media"),
});

/**
 * FR-6 / FR-2: signed upload URL for a property photo (property-media, public)
 * or a source capture video (raw-videos, private). Object is keyed under
 * {agent_id}/{property_id}/ so storage RLS confines each agent to their prefix.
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
  const { property_id, content_type, bucket } = parsed.data;

  const allowed = bucket === "raw-videos" ? VIDEO_TYPES : PHOTO_TYPES;
  const ext = EXT[content_type];
  if (!allowed.includes(content_type) || !ext) {
    return NextResponse.json({ error: "unsupported type" }, { status: 400 });
  }

  // agent-logos: an agent's own branding asset, keyed by {agent_id}/ only (no
  // property). Storage RLS still confines writes to their own prefix.
  let key: string;
  if (bucket === "agent-logos") {
    key = `${user.id}/${crypto.randomUUID()}.${ext}`;
  } else {
    if (!property_id) {
      return NextResponse.json({ error: "property_id required" }, { status: 400 });
    }
    const { data: prop } = await supabase
      .from("properties")
      .select("id")
      .eq("id", property_id)
      .eq("agent_id", user.id)
      .maybeSingle();
    if (!prop) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    key = `${user.id}/${property_id}/${crypto.randomUUID()}.${ext}`;
  }
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(key);
  if (error || !data) {
    return NextResponse.json({ error: "sign failed" }, { status: 500 });
  }

  // Public URL only meaningful for public buckets (raw-videos is private).
  const public_url =
    bucket === "raw-videos"
      ? null
      : supabase.storage.from(bucket).getPublicUrl(key).data.publicUrl;

  return NextResponse.json({ path: data.path, token: data.token, public_url });
}
