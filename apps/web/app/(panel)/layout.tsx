import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@emlak/db/server";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/panel/app-sidebar";
import { PanelTopbar } from "@/components/panel/panel-topbar";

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
    .select("full_name, slug, logo_url")
    .eq("id", user.id)
    .single();

  const displayName = agent?.full_name?.trim() || user.email || "Danışman";

  // Persisted sidebar state → no open/closed flicker on load.
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar
        name={displayName}
        email={user.email ?? ""}
        slug={agent?.slug ?? null}
        logoUrl={agent?.logo_url ?? null}
      />
      <SidebarInset>
        <PanelTopbar />
        <main className="min-w-0 px-5 py-6 sm:px-8 lg:py-10">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
