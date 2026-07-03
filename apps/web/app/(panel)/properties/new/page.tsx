import type { Metadata } from "next";
import { PageHeader } from "@/components/panel/page-header";
import { PropertyForm } from "@/components/panel/property-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "Yeni ilan" };

export default function NewPropertyPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Portföy"
        title="Yeni ilan"
        description="Temel bilgileri gir; sonraki adımda fotoğraf ekleyip yayınla."
      />
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="font-display text-lg text-ink">
            İlan bilgileri
          </CardTitle>
          <CardDescription>
            Başlık, fiyat, konum ve açıklamayı gir — fotoğraf ve 3B tur bir
            sonraki adımda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PropertyForm mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
