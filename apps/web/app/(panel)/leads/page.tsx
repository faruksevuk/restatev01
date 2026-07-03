import type { Metadata } from "next";
import { Inbox } from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { EmptyState } from "@/components/panel/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = { title: "Talepler" };
export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  new: "Yeni",
  contacted: "İletişimde",
  closed: "Kapandı",
};

const statusVariant: Record<string, "default" | "secondary" | "outline"> = {
  new: "default",
  contacted: "secondary",
  closed: "outline",
};

const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const chars = parts.slice(0, 2).map((p) => p[0]!.toLocaleUpperCase("tr-TR"));
  return chars.join("") || "?";
}

export default async function LeadsPage() {
  const supabase = await createServerSupabase();
  // Same query as before + a display-only embed of the related listing title
  // (leads are owner-only via RLS; no filter/scoping change).
  const { data } = await supabase
    .from("leads")
    .select("id, name, phone, message, status, created_at, property:properties(title)")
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
        <>
          {/* lg+ : table */}
          <Card className="hidden gap-0 overflow-hidden py-0 shadow-soft lg:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-faint">
                    Ad
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-faint">
                    Telefon
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-faint">
                    İlan
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-faint">
                    Mesaj
                  </TableHead>
                  <TableHead className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wider text-faint">
                    Tarih
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className="bg-lime-100 text-xs font-semibold text-lime-700">
                            {initials(l.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-ink">{l.name}</span>
                        <Badge variant={statusVariant[l.status] ?? "outline"}>
                          {statusLabel[l.status] ?? l.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3 tabular-nums text-muted">
                      {l.phone}
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate px-4 py-3 text-muted">
                      {l.property?.title ?? "—"}
                    </TableCell>
                    <TableCell className="max-w-[260px] truncate px-4 py-3 text-muted">
                      {l.message ?? "—"}
                    </TableCell>
                    <TableCell className="px-5 py-3 text-right text-faint">
                      {dateFmt.format(new Date(l.created_at))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* below lg : stacked cards */}
          <div className="space-y-3 lg:hidden">
            {leads.map((l) => (
              <Card key={l.id} className="gap-0 py-4 shadow-soft">
                <CardContent className="px-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar size="lg">
                        <AvatarFallback className="bg-lime-100 text-sm font-semibold text-lime-700">
                          {initials(l.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{l.name}</p>
                        <p className="text-sm tabular-nums text-muted">{l.phone}</p>
                      </div>
                    </div>
                    <Badge variant={statusVariant[l.status] ?? "outline"}>
                      {statusLabel[l.status] ?? l.status}
                    </Badge>
                  </div>
                  {l.property?.title ? (
                    <p className="mt-3 truncate text-xs font-medium text-faint">
                      İlan: <span className="text-muted">{l.property.title}</span>
                    </p>
                  ) : null}
                  {l.message ? (
                    <p className="mt-1.5 line-clamp-2 text-sm text-muted">
                      {l.message}
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs text-faint">
                    {dateFmt.format(new Date(l.created_at))}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
