import type { Metadata } from "next";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { SettingsForm } from "@/components/panel/settings-form";

export const metadata: Metadata = { title: "Ayarlar" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: agent } = await supabase
    .from("agents")
    .select("full_name, phone, agency_name, bio")
    .eq("id", user!.id)
    .single();

  return (
    <div>
      <PageHeader
        eyebrow="Hesap"
        title="Ayarlar"
        description="Profilin ilan sayfalarında iletişim bilgisi olarak görünür."
      />
      <SettingsForm
        agent={
          agent ?? { full_name: "", phone: null, agency_name: null, bio: null }
        }
      />
    </div>
  );
}
