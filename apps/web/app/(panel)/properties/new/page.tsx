import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import { PageHeader } from "@/components/panel/page-header";
import { ComingSoon } from "@/components/panel/coming-soon";

export const metadata: Metadata = { title: "Yeni ilan" };

export default function NewPropertyPage() {
  return (
    <div>
      <PageHeader eyebrow="Portföy" title="Yeni ilan" />
      <ComingSoon
        icon={Building2}
        title="İlan oluşturma formu"
        description="Fotoğraf yükleme, haritadan konum ve yayınlama akışı bir sonraki sürümde geliyor."
        milestone="M2 · İlan yönetimi"
      />
    </div>
  );
}
