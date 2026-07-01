import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/panel/page-header";
import { ComingSoon } from "@/components/panel/coming-soon";

export const metadata: Metadata = { title: "Analitik" };

export default function AnalyticsPage() {
  return (
    <div>
      <PageHeader eyebrow="Ölçüm" title="Analitik" />
      <ComingSoon
        icon={BarChart3}
        title="İlan analitiği"
        description="Görüntülenme, tur açılışı, talep ve dönüşüm metrikleri burada raporlanacak."
        milestone="P1 · Analitik panosu"
      />
    </div>
  );
}
