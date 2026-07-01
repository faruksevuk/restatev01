import { NextResponse } from "next/server";
import { createServerSupabase } from "@emlak/db/server";

/**
 * OAuth / email-confirmation callback. Exchanges the `code` for a session and
 * redirects into the panel (or the `next` destination).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
