import { z } from "zod";

/**
 * Shared Zod schemas — the single validation source across client, server,
 * and worker (PRD §07). Property / lead / job schemas land in M1–M3.
 *
 * M0 ships only shared enums that the data model (PRD §08) already fixes, so
 * every layer references the same literal sets from day one.
 */

export const propertyType = z.enum(["konut", "isyeri", "arsa"]);
export type PropertyType = z.infer<typeof propertyType>;

export const propertyStatus = z.enum(["draft", "published"]);
export type PropertyStatus = z.infer<typeof propertyStatus>;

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
