import type { Metadata } from "next";
import { Calculator } from "lucide-react";
import { PageHeader } from "@/components/panel/page-header";
import { ComingSoon } from "@/components/panel/coming-soon";

export const metadata: Metadata = { title: "Fizibilite" };

export default function FeasibilityPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Arsa"
        title="Fizibilite"
        description="Arsa ilanları için hızlı imar ve değer hesabı."
      />
      <ComingSoon
        icon={Calculator}
        title="İmar / fizibilite hesabı"
        description="Parsel × emsal ile inşa edilebilir alan, yaklaşık bağımsız bölüm ve kaba değer hesaplanacak."
        milestone="P1 · Fizibilite-lite"
      />
    </div>
  );
}
