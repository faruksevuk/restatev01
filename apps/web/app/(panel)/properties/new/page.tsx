import type { Metadata } from "next";
import { PageHeader } from "@/components/panel/page-header";
import { PropertyForm } from "@/components/panel/property-form";

export const metadata: Metadata = { title: "Yeni ilan" };

export default function NewPropertyPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Portföy"
        title="Yeni ilan"
        description="Temel bilgileri gir; sonraki adımda fotoğraf ekleyip yayınla."
      />
      <PropertyForm mode="create" />
    </div>
  );
}
