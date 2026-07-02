import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { CaptureWizard } from "@/components/panel/capture/capture-wizard";

export const metadata: Metadata = { title: "3B Tur çek" };
export const dynamic = "force-dynamic";

export default async function CaptureForPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Owner-scoped (rule #4): never open another agent's published listing here.
  const { data: property } = await supabase
    .from("properties")
    .select("id, title, slug, has_tour")
    .eq("id", id)
    .eq("agent_id", user.id)
    .maybeSingle();
  if (!property) notFound();

  const { data: job } = await supabase
    .from("jobs")
    .select("id, state, progress, error")
    .eq("property_id", id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div>
      <Link
        href="/capture"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Çekim listesi
      </Link>
      <PageHeader
        eyebrow="3B Tur"
        title="Videoyla 3B tur çek"
        description="Aşağıdaki ipuçlarına uyarak telefonunla çek; sonra tek dokunuşla yükle."
      />
      <CaptureWizard
        propertyId={property.id}
        slug={property.slug}
        propertyTitle={property.title}
        initialJob={job ?? null}
      />
    </div>
  );
}
