import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/auth/session";
import { logout } from "../actions";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/listings", label: "Listings" },
  { href: "/admin/floorplan", label: "Floor plan" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/calendar", label: "Calendar" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const session = await verifyAdminSession(token);
  if (!session) redirect("/admin/login");

  return (
    <div className="flex min-h-dvh">
      <aside className="hidden w-60 shrink-0 flex-col border-e border-border bg-card/40 p-5 sm:flex">
        <div>
          <p className="font-display text-lg text-accent">Mehmet Vefa</p>
          <p className="text-xs text-muted">Admin console</p>
          <Link
            href="/"
            className="mt-3 inline-flex items-center gap-1 text-xs text-muted transition hover:text-accent"
          >
            ← Back to site
          </Link>
        </div>
        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-lg px-3 py-2 text-sm text-foreground/80 transition hover:bg-background hover:text-accent"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <form action={logout} className="mt-auto pt-6">
          <button
            type="submit"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm text-muted transition hover:text-accent"
          >
            Sign out
          </button>
        </form>
      </aside>

      <div className="flex-1">
        <div className="flex items-center gap-2 overflow-x-auto border-b border-border p-3 sm:hidden">
          <Link
            href="/"
            className="whitespace-nowrap rounded-lg border border-border px-3 py-1.5 text-sm text-muted"
          >
            ← Site
          </Link>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="whitespace-nowrap rounded-lg border border-border px-3 py-1.5 text-sm"
            >
              {n.label}
            </Link>
          ))}
        </div>
        <main className="p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
