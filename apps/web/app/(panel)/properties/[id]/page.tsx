import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { PropertyForm } from "@/components/panel/property-form";
import { PhotoManager } from "@/components/panel/photo-manager";
import { PublishBar } from "@/components/panel/publish-bar";
import { CaptureTour } from "@/components/panel/capture-tour";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "İlanı düzenle" };
export const dynamic = "force-dynamic";

export default async function EditPropertyPage({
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

  // Owner-scoped: without the agent filter, properties_select RLS would let an
  // agent open another agent's *published* listing in the editor.
  const { data: property } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .eq("agent_id", user.id)
    .maybeSingle();
  if (!property) notFound();

  const { data: media } = await supabase
    .from("property_media")
    .select("id, url")
    .eq("property_id", id)
    .order("sort_order", { ascending: true });

  const { data: job } = await supabase
    .from("jobs")
    .select("id, state, progress, error")
    .eq("property_id", id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Portföy" title={property.title || "İlanı düzenle"} />

      <PublishBar
        propertyId={property.id}
        slug={property.slug}
        status={property.status}
        siteUrl={siteUrl}
      />

      <CaptureTour
        propertyId={property.id}
        slug={property.slug}
        initialJob={job ?? null}
        hasTour={property.has_tour}
        siteUrl={siteUrl}
      />

      <PhotoManager
        propertyId={property.id}
        media={media ?? []}
        coverUrl={property.cover_url}
      />

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg text-ink">
            İlan bilgileri
          </CardTitle>
          <CardDescription>
            Başlık, fiyat, konum ve açıklamayı buradan güncelle.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PropertyForm
            mode="edit"
            propertyId={property.id}
            defaultValues={{
              title: property.title,
              type: property.type,
              price: property.price != null ? String(property.price) : "",
              currency: property.currency,
              area_m2: property.area_m2 != null ? String(property.area_m2) : "",
              rooms: property.rooms ?? "",
              district: property.district ?? "",
              city: property.city ?? "",
              address: property.address ?? "",
              description: property.description ?? "",
              lat: property.lat,
              lng: property.lng,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
