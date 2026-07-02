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
    .select(
      "full_name, phone, whatsapp, agency_name, bio, slug, tagline, brand_color, logo_url, banner_url, instagram, website_url, regions, experience_years, cert_myk, cert_yetki",
    )
    .eq("id", user!.id)
    .single();

  return (
    <div>
      <PageHeader
        eyebrow="Hesap"
        title="Profil & Marka"
        description="Markanı ve güven bilgilerini düzenle — vitrin sayfan ve ilanların bunları gösterir."
      />
      <SettingsForm agent={agent ?? null} />
    </div>
  );
}
