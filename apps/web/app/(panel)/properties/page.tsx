import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, Plus, Boxes, Pencil, Video } from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { EmptyState } from "@/components/panel/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const metadata: Metadata = { title: "İlanlar" };
export const dynamic = "force-dynamic";

type PropertyRow = {
  id: string;
  title: string;
  district: string | null;
  city: string | null;
  status: string;
  price: number | string | null;
  currency: string | null;
  has_tour: boolean | null;
  slug: string | null;
};

function formatLocation(p: PropertyRow) {
  return [p.district, p.city].filter(Boolean).join(", ") || "—";
}

function formatPrice(p: PropertyRow) {
  if (p.price == null) return null;
  return `${new Intl.NumberFormat("tr-TR").format(Number(p.price))} ${p.currency ?? ""}`.trim();
}

function StatusBadge({ status }: { status: string }) {
  if (status === "published") {
    return <Badge className="bg-lime-100 text-lime-700">Yayında</Badge>;
  }
  return <Badge variant="secondary">Taslak</Badge>;
}

function TourBadge() {
  return (
    <Badge variant="outline" className="border-accent/40 text-lime-700">
      <Boxes /> 3B TUR
    </Badge>
  );
}

export default async function PropertiesPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  // Owner-scoped: properties_select RLS also exposes others' published listings
  // (it serves the public site), so the panel must filter by agent.
  const { data: properties } = await supabase
    .from("properties")
    .select("id, title, district, city, status, price, currency, has_tour, slug")
    .eq("agent_id", user.id)
    .order("created_at", { ascending: false });

  const list: PropertyRow[] = properties ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Portföy"
        title="İlanlar"
        description="Tüm ilanlarını buradan yönet."
        action={
          <Button asChild>
            <Link href="/properties/new">
              <Plus className="h-4 w-4" />
              Yeni ilan
            </Link>
          </Button>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Henüz ilan yok"
          description="İlk ilanını oluştur ve telefon videondan otomatik bir 3B tur üret."
          action={
            <Button asChild>
              <Link href="/properties/new">
                <Plus className="h-4 w-4" />
                İlan oluştur
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop: table */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-card lg:block">
            <Table>
              <TableHeader>
                <TableRow className="border-line hover:bg-transparent">
                  <TableHead className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-faint">
                    İlan
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-faint">
                    Fiyat
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-faint">
                    Durum
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-faint">
                    3B
                  </TableHead>
                  <TableHead className="px-4 py-3 text-right">
                    <span className="sr-only">İşlemler</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((p) => {
                  const price = formatPrice(p);
                  return (
                    <TableRow key={p.id} className="border-line">
                      <TableCell className="max-w-0 px-5 py-3.5">
                        <Link
                          href={`/properties/${p.id}`}
                          className="block truncate font-medium text-ink hover:underline"
                        >
                          {p.title}
                        </Link>
                        <p className="truncate text-sm text-faint">
                          {formatLocation(p)}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-sm tabular-nums text-muted">
                        {price ?? <span className="text-faint">—</span>}
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <StatusBadge status={p.status} />
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        {p.has_tour ? (
                          <TourBadge />
                        ) : (
                          <span className="text-sm text-faint">—</span>
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button asChild variant="ghost" size="icon">
                                <Link
                                  href={`/properties/${p.id}`}
                                  aria-label="İlanı düzenle"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Link>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>İlanı düzenle</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button asChild variant="ghost" size="icon">
                                <Link
                                  href={`/capture/${p.id}`}
                                  aria-label="3B tur çek"
                                >
                                  <Video className="h-4 w-4" />
                                </Link>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>3B tur çek</TooltipContent>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile / tablet: stacked cards */}
          <div className="grid gap-3 lg:hidden">
            {list.map((p) => {
              const price = formatPrice(p);
              return (
                <Card key={p.id} className="gap-0 border-line py-4 shadow-card">
                  <CardContent className="px-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/properties/${p.id}`}
                          className="block truncate font-medium text-ink hover:underline"
                        >
                          {p.title}
                        </Link>
                        <p className="mt-0.5 truncate text-sm text-faint">
                          {formatLocation(p)}
                        </p>
                      </div>
                      <StatusBadge status={p.status} />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm font-medium tabular-nums text-ink">
                          {price ?? "—"}
                        </span>
                        {p.has_tour ? <TourBadge /> : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button asChild variant="ghost" size="icon">
                          <Link
                            href={`/properties/${p.id}`}
                            aria-label="İlanı düzenle"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button asChild variant="ghost" size="icon">
                          <Link
                            href={`/capture/${p.id}`}
                            aria-label="3B tur çek"
                          >
                            <Video className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
