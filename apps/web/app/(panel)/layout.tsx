import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { Wordmark } from "@/components/brand";
import { SidebarNav } from "@/components/panel/sidebar-nav";
import { signOut } from "@/app/(auth)/actions";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Middleware already guards, but never render the panel without a user.
  if (!user) redirect("/login");

  const { data: agent } = await supabase
    .from("agents")
    .select("full_name, slug")
    .eq("id", user.id)
    .single();

  const displayName = agent?.full_name?.trim() || user.email || "Danışman";

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface/40 p-4 lg:flex">
        <div className="px-2 py-3">
          <Wordmark />
        </div>
        <div className="mt-4 flex-1">
          <SidebarNav />
        </div>
        <UserCard name={displayName} email={user.email ?? ""} slug={agent?.slug} />
      </aside>

      {/* Mobile top bar + nav */}
      <div className="lg:hidden">
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-base/85 px-4 py-3 backdrop-blur">
          <Wordmark />
          <form action={signOut}>
            <button
              type="submit"
              aria-label="Çıkış yap"
              className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted hover:text-ink"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
        <div className="border-b border-line bg-surface/30 px-3 py-2">
          <SidebarNav orientation="horizontal" />
        </div>
      </div>

      {/* Content */}
      <main className="min-w-0 px-5 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto w-full max-w-5xl">{children}</div>
      </main>
    </div>
  );
}

function UserCard({
  name,
  email,
  slug,
}: {
  name: string;
  email: string;
  slug?: string | null;
}) {
  const initial = name.charAt(0).toUpperCase();
  return (
    <div className="mt-4 rounded-xl border border-line bg-surface p-3">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/15 font-display text-sm font-semibold text-accent">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{name}</p>
          <p className="truncate text-xs text-faint">
            {slug ? `/a/${slug}` : email}
          </p>
        </div>
      </div>
      <form action={signOut} className="mt-3">
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-line py-2 text-xs font-medium text-muted transition-colors hover:border-danger/40 hover:text-danger"
        >
          <LogOut className="h-3.5 w-3.5" />
          Çıkış yap
        </button>
      </form>
    </div>
  );
}
