import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

/**
 * Service-role admin client. Bypasses RLS.
 *
 * ⚠️  WORKER-ONLY. This must NEVER be imported from apps/web or any client
 * bundle (PRD §07, §12: "service-role key only in worker"). It reads
 * SUPABASE_SERVICE_ROLE_KEY, which is not exposed to the browser.
 */
export function createAdminClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "createAdminClient() requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. " +
        "These are worker-only secrets and must not be present in the web app.",
    );
  }

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
