import "server-only";
import postgres from "postgres";
import { env } from "@/lib/env";

// Standard Postgres driver (porsager) — exposes the same `sql`...`` tagged-
// template API the app used with the Neon driver, but speaks to ANY Postgres,
// including our Supabase project via its IPv4 pooler. `prepare:false` keeps it
// compatible with Supabase's transaction pooler (Vercel-safe); `search_path`
// pins every connection to the isolated `mehmetvefa` schema.
// Migrations still run via scripts/migrate.mjs (pg), not this.
const client = postgres(env.DATABASE_URL, {
  prepare: false,
  connection: { search_path: "mehmetvefa,public" },
  ssl: { rejectUnauthorized: false },
});

// The app was written for the Neon driver: rows were loosely typed and each
// call site casts the result with `as T[]`. porsager's stricter `Row` type
// would break those casts, so present the tagged template as returning
// permissive rows — the per-call `as T[]` casts remain the source of truth,
// unchanged across all 13 query files. (This assertion is compile-time only;
// at runtime this is the real porsager client.)
/* eslint-disable @typescript-eslint/no-explicit-any */
export const sql = client as unknown as (
  strings: TemplateStringsArray,
  ...values: readonly any[]
) => Promise<any[]>;
/* eslint-enable @typescript-eslint/no-explicit-any */
