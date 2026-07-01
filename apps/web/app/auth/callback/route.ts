import { NextResponse } from "next/server";
import { createServerSupabase } from "@emlak/db/server";

/**
 * OAuth / email-confirmation callback. Exchanges the `code` for a session and
 * redirects into the panel (or the `next` destination).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/dashboard";
  // Only same-origin relative paths — blocks open redirect via `next`.
  const next = /^\/(?!\/)/.test(rawNext) ? rawNext : "/dashboard";

  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
