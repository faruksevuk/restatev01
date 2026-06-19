import "server-only";
import { neon } from "@neondatabase/serverless";
import { env } from "@/lib/env";

// HTTP-based Neon client over the POOLED connection — ideal for serverless /
// Server Components / Server Actions. Usage: const rows = await sql`SELECT ...`.
// Migrations use the UNPOOLED string via scripts/migrate.mjs (pg), not this.
export const sql = neon(env.DATABASE_URL);
