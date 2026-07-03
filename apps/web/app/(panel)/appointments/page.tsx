import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/panel/page-header";
import { ComingSoon } from "@/components/panel/coming-soon";

export const metadata: Metadata = { title: "Randevular" };

export default function AppointmentsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Planlama"
        title="Randevular"
        description="Yerinde görme taleplerini tek takvimde yönet."
      />
      <ComingSoon
        icon={CalendarDays}
        title="Randevu talepleri"
        description="Ziyaretçilerin yerinde görme talepleri panelde toplanacak."
        milestone="P1 · Randevu planlama"
      />
    </div>
  );
}
