import { z } from "zod";

/** Turkish-aware slugify: "Deniz Manzaralı 3+1" → "deniz-manzarali-3-1". */
export function slugify(input: string): string {
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", İ: "i", Â: "a", â: "a",
  };
  return input
    .trim()
    .replace(/[çğıöşüİÂâ]/g, (c) => map[c] ?? c)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "ilan";
}

/**
 * Shared Zod schemas — the single validation source across client, server,
 * and worker (PRD §07). Enums mirror the Postgres enum types (PRD §08).
 */

// --- Enums (must match the DB enum types) -----------------------------------
export const propertyType = z.enum(["konut", "isyeri", "arsa"]);
export type PropertyType = z.infer<typeof propertyType>;

export const propertyStatus = z.enum(["draft", "published"]);
export type PropertyStatus = z.infer<typeof propertyStatus>;

export const mediaKind = z.enum(["photo", "cover", "floorplan"]);
export type MediaKind = z.infer<typeof mediaKind>;

export const jobState = z.enum([
  "queued",
  "extracting",
  "reconstructing",
  "training",
  "optimizing",
  "qa",
  "ready",
  "failed",
]);
export type JobState = z.infer<typeof jobState>;

export const qaStatus = z.enum(["pass", "review", "fail"]);
export type QaStatus = z.infer<typeof qaStatus>;

export const leadStatus = z.enum(["new", "contacted", "closed"]);
export type LeadStatus = z.infer<typeof leadStatus>;

export const analyticsType = z.enum(["page_view", "tour_open", "lead", "share"]);
export type AnalyticsType = z.infer<typeof analyticsType>;

// --- Property (CRUD input, used by the panel form in M2) --------------------
export const propertyInput = z.object({
  title: z.string().min(3, "Başlık en az 3 karakter olmalı").max(160),
  description: z.string().max(5000).optional().nullable(),
  type: propertyType.default("konut"),
  status: propertyStatus.default("draft"),
  price: z.coerce.number().nonnegative().nullable().optional(),
  currency: z.string().default("TRY"),
  address: z.string().max(500).optional().nullable(),
  district: z.string().max(120).optional().nullable(),
  city: z.string().max(120).optional().nullable(),
  lat: z.coerce.number().min(-90).max(90).optional().nullable(),
  lng: z.coerce.number().min(-180).max(180).optional().nullable(),
  area_m2: z.coerce.number().nonnegative().optional().nullable(),
  rooms: z.string().max(40).optional().nullable(),
});
export type PropertyInput = z.infer<typeof propertyInput>;

// --- Capture video validation (client + tests share this) -------------------
// Server-side hard limits (bucket policy, migration 0007): 500MB + video mime.
// These mirror that ceiling and add UX-level guidance the browser checks before
// upload. Pure function — no browser/DOM deps, safe in schemas package.
export const ACCEPTED_VIDEO_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
] as const;

export const CAPTURE_VIDEO_LIMITS = {
  minWarnSec: 20,
  maxSec: 360, // 6 min
  maxBytes: 500 * 1024 * 1024, // 500 MB — matches the raw-videos bucket cap
} as const;

export type CaptureCheck = {
  level: "ok" | "warn" | "block";
  messages: string[];
};

/**
 * Validate a picked/recorded capture video before upload. `durationSec` is null
 * when the browser can't read metadata — that's a soft warn, never a block.
 */
export function validateCaptureVideo(input: {
  durationSec: number | null;
  bytes: number;
  mimeType: string;
}): CaptureCheck {
  const blocks: string[] = [];
  const warns: string[] = [];
  const mime = (input.mimeType || "").toLowerCase().split(";")[0].trim();

  if (!ACCEPTED_VIDEO_TYPES.includes(mime as (typeof ACCEPTED_VIDEO_TYPES)[number])) {
    blocks.push(
      "Bu video biçimi desteklenmiyor. Telefonunun kamera uygulamasıyla MP4/MOV çek.",
    );
  }
  if (input.bytes > CAPTURE_VIDEO_LIMITS.maxBytes) {
    blocks.push(
      "Video 500 MB sınırını aşıyor. Kamera ayarından 1080p çözünürlük seç veya daha kısa bir tur çek.",
    );
  }
  if (input.durationSec != null && input.durationSec > CAPTURE_VIDEO_LIMITS.maxSec) {
    blocks.push(
      "Video 6 dakikadan uzun. Her odada tek tur yeterli — daha kısa bir çekim yap.",
    );
  }
  if (
    input.durationSec != null &&
    input.durationSec > 0 &&
    input.durationSec < CAPTURE_VIDEO_LIMITS.minWarnSec
  ) {
    warns.push(
      "Video çok kısa görünüyor — tüm odaları dolaştığından emin ol. Yine de yükleyebilirsin.",
    );
  }

  if (blocks.length) return { level: "block", messages: blocks };
  if (warns.length) return { level: "warn", messages: warns };
  return { level: "ok", messages: [] };
}

// --- Lead (public form, FR-8; KVKK consent is required) ---------------------
export const leadInput = z.object({
  property_id: z.string().uuid(),
  name: z.string().min(2, "Ad Soyad giriniz").max(120),
  phone: z
    .string()
    .min(7, "Geçerli bir telefon giriniz")
    .max(30)
    .regex(/^[0-9+()\s-]+$/, "Telefon yalnızca rakam ve +()- içerebilir"),
  message: z.string().max(2000).optional().nullable(),
  kvkk_consent: z.literal(true, {
    errorMap: () => ({ message: "Devam etmek için KVKK onayı gereklidir" }),
  }),
});
export type LeadInput = z.infer<typeof leadInput>;

// --- Agent brand & credibility profile (settings; prestige wedge) -----------
// Shared so the settings action and tests validate identically. instagram/
// website are lenient strings (normalized at render). logo_url/banner_url MUST
// be Supabase storage public URLs — they're rendered as raw <img src> in the OG
// routes (satori server-fetches the src), so an arbitrary URL would be an SSRF
// vector. This allowlist blocks anything but our own storage host.
export const storagePublicUrl = z
  .string()
  .max(600)
  .regex(
    /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//,
    "Geçersiz görsel adresi",
  );

export const agentProfileInput = z.object({
  full_name: z.string().min(2, "Ad Soyad giriniz").max(120),
  phone: z.string().max(30).optional().nullable(),
  whatsapp: z.string().max(30).optional().nullable(),
  agency_name: z.string().max(160).optional().nullable(),
  bio: z.string().max(1000).optional().nullable(),
  tagline: z.string().max(160).optional().nullable(),
  brand_color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Geçerli bir renk seçiniz")
    .optional()
    .nullable(),
  logo_url: storagePublicUrl.optional().nullable(),
  banner_url: storagePublicUrl.optional().nullable(),
  instagram: z.string().max(120).optional().nullable(),
  website_url: z.string().max(300).optional().nullable(),
  regions: z.string().max(300).optional().nullable(),
  experience_years: z.coerce
    .number()
    .int()
    .min(0)
    .max(80)
    .optional()
    .nullable(),
  cert_myk: z.boolean().optional().default(false),
  cert_yetki: z.boolean().optional().default(false),
});
export type AgentProfileInput = z.infer<typeof agentProfileInput>;

// --- Analytics event ingest (FR-10) -----------------------------------------
export const analyticsEventInput = z.object({
  type: analyticsType,
  property_id: z.string().uuid().optional().nullable(),
  meta: z.record(z.unknown()).optional(),
});
export type AnalyticsEventInput = z.infer<typeof analyticsEventInput>;
