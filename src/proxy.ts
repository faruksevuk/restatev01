import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { ADMIN_COOKIE, verifyAdminSession } from "./lib/auth/session";

// Next.js 16 renamed the `middleware.ts` convention to `proxy.ts`.
// One proxy composes two concerns:
//   - /admin/*  → placeholder-session gate (redirect to /admin/login if absent)
//   - everything else → next-intl locale negotiation/redirects
// (CSP + security headers fold in at M7.)
const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login") {
      return NextResponse.next();
    }
    const session = await verifyAdminSession(
      request.cookies.get(ADMIN_COOKIE)?.value,
    );
    if (!session) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  // All paths except API routes, Next internals, and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
