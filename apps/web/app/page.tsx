import { redirect } from "next/navigation";
import { createServerSupabase } from "@emlak/db/server";

export const dynamic = "force-dynamic";

/**
 * No marketing landing — the root opens the actual tool.
 * Signed in → panel; otherwise → login (which links to public search for buyers).
 */
export default async function Home() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  redirect(user ? "/dashboard" : "/login");
}
