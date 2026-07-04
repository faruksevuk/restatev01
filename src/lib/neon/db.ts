import "server-only";
import postgres from "postgres";
import { env } from "@/lib/env";

// Standard Postgres driver (porsager) — exposes the same `sql`...`` tagged-
// template API the app used with the Neon driver, but speaks to ANY Postgres,
// including our Supabase project via its IPv4 pooler. `prepare:false` keeps it
// compatible with Supabase's transaction pooler (Vercel-safe); `search_path`
// pins every connection to the isolated `mehmetvefa` schema.
// Migrations still run via scripts/migrate.mjs (pg), not this.
export const sql = postgres(env.DATABASE_URL, {
  prepare: false,
  connection: { search_path: "mehmetvefa,public" },
  ssl: { rejectUnauthorized: false },
});
