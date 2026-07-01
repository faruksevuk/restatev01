import type { Metadata } from "next";
import { Inbox } from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { EmptyState } from "@/components/panel/empty-state";

export const metadata: Metadata = { title: "Talepler" };
export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  new: "Yeni",
  contacted: "İletişimde",
  closed: "Kapandı",
};

export default async function LeadsPage() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("leads")
    .select("id, name, phone, message, status, created_at")
    .order("created_at", { ascending: false });

  const leads = data ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Mini CRM"
        title="Talepler"
        description="İlanlarına gelen alıcı talepleri."
      />

      {leads.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="Henüz talep yok"
          description="Bir ilan yayınladığında, alıcıların bıraktığı iletişim talepleri burada listelenir."
        />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
          {leads.map((l) => (
            <li key={l.id} className="px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-ink">{l.name}</p>
                <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted">
                  {statusLabel[l.status] ?? l.status}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-muted">{l.phone}</p>
              {l.message ? (
                <p className="mt-1.5 text-sm text-faint">{l.message}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
