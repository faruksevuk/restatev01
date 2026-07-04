import "server-only";
import { z } from "zod";

// Server-only environment. Never import this from client components or edge code
// that doesn't need it (the admin session reads ADMIN_SESSION_SECRET directly).
const schema = z.object({
  DATABASE_URL: z.string().url(),
  DATABASE_URL_UNPOOLED: z.string().url().optional(),

  // Object storage = Supabase Storage (native REST), authenticated with the
  // service-role key we already hold — no separate S3 access keys needed.
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  STORAGE_BUCKET: z.string().min(1).default("mehmetvefa-media"),

  ADMIN_USERNAME: z.string().min(1).default("admin"),
  ADMIN_PASSWORD: z.string().min(1),
  ADMIN_SESSION_SECRET: z.string().min(16),
});

export const env = schema.parse(process.env);
