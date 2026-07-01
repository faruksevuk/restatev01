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

// --- Analytics event ingest (FR-10) -----------------------------------------
export const analyticsEventInput = z.object({
  type: analyticsType,
  property_id: z.string().uuid().optional().nullable(),
  meta: z.record(z.unknown()).optional(),
});
export type AnalyticsEventInput = z.infer<typeof analyticsEventInput>;
