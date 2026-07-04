import "server-only";
import { env } from "@/lib/env";

// Object storage adapter — Supabase Storage native REST API, authenticated with
// the service-role key (server-only). Keeps the same tiny surface the app used
// with the S3 client (`uploadObject` + `publicUrl`), so no call sites change.
// (Was the provider-agnostic AWS S3 SDK; swapped to Supabase Storage so we can
// reuse the service-role key we already hold instead of separate S3 keys. To
// move to R2 later, restore the S3-SDK version — an env-only concern there.)

const BASE = env.SUPABASE_URL.replace(/\/$/, "");
const BUCKET = env.STORAGE_BUCKET;
const clean = (key: string) => key.replace(/^\/+/, "");

export function publicUrl(key: string): string {
  return `${BASE}/storage/v1/object/public/${BUCKET}/${clean(key)}`;
}

export async function uploadObject(
  key: string,
  body: Buffer | Uint8Array | string,
  contentType: string,
): Promise<string> {
  const k = clean(key);
  const bytes: Uint8Array =
    typeof body === "string"
      ? new TextEncoder().encode(body)
      : body instanceof Buffer
        ? new Uint8Array(body)
        : body;
  const res = await fetch(`${BASE}/storage/v1/object/${BUCKET}/${k}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": contentType,
      "x-upsert": "true",
    },
    // Node's fetch accepts a byte array at runtime; the DOM `BodyInit` type is
    // stricter (rejects Uint8Array<ArrayBufferLike>), so cast past it.
    body: bytes as unknown as BodyInit,
  });
  if (!res.ok) {
    throw new Error(`storage upload failed (${res.status}): ${await res.text()}`);
  }
  return publicUrl(k);
}
