import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, Plus, Boxes, Video } from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { EmptyState } from "@/components/panel/empty-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "İlanlar" };
export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  draft: "Taslak",
  published: "Yayında",
};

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

  const list = properties ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Portföy"
        title="İlanlar"
        description="Tüm ilanlarını buradan yönet."
        action={
          <Link href="/properties/new">
            <Button>
              <Plus className="h-4 w-4" />
              Yeni ilan
            </Button>
          </Link>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Henüz ilan yok"
          description="İlk ilanını oluştur ve telefon videondan otomatik bir 3B tur üret."
          action={
            <Link href="/properties/new">
              <Button>
                <Plus className="h-4 w-4" />
                İlan oluştur
              </Button>
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
          {list.map((p) => (
            <li key={p.id} className="flex items-stretch">
              <Link
                href={`/properties/${p.id}`}
                className="flex min-w-0 flex-1 items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-2/50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-ink">{p.title}</p>
                    {p.has_tour ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                        <Boxes className="h-3 w-3" /> 3B
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-sm text-faint">
                    {[p.district, p.city].filter(Boolean).join(", ") || "—"}
                  </p>
                </div>
                {p.price != null ? (
                  <span className="hidden text-sm tabular-nums text-muted sm:block">
                    {new Intl.NumberFormat("tr-TR").format(Number(p.price))}{" "}
                    {p.currency}
                  </span>
                ) : null}
                <span
                  className={
                    "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium " +
                    (p.status === "published"
                      ? "bg-success/15 text-success"
                      : "bg-surface-2 text-muted")
                  }
                >
                  {statusLabel[p.status] ?? p.status}
                </span>
              </Link>
              <Link
                href={`/capture/${p.id}`}
                aria-label="3B tur çek"
                title="3B tur çek"
                className="flex w-14 shrink-0 items-center justify-center border-l border-line text-faint transition-colors hover:bg-lime-50 hover:text-lime-700"
              >
                <Video className="h-5 w-5" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
