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
  property_id: z.string().uuid(),
  content_type: z.string(),
  bucket: z.enum(["property-media", "raw-videos"]).default("property-media"),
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

  const { data: prop } = await supabase
    .from("properties")
    .select("id")
    .eq("id", property_id)
    .eq("agent_id", user.id)
    .maybeSingle();
  if (!prop) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const key = `${user.id}/${property_id}/${crypto.randomUUID()}.${ext}`;
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(key);
  if (error || !data) {
    return NextResponse.json({ error: "sign failed" }, { status: 500 });
  }

  // Public URL only meaningful for the public bucket.
  const public_url =
    bucket === "property-media"
      ? supabase.storage.from(bucket).getPublicUrl(key).data.publicUrl
      : null;

  return NextResponse.json({ path: data.path, token: data.token, public_url });
}
