import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Boxes,
  Inbox,
  Plus,
  ArrowRight,
} from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { Button } from "@/components/ui/button";
import { TourFrame } from "@/components/tour-frame";

export const metadata: Metadata = { title: "Panel" };
export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  draft: "Taslak",
  published: "Yayında",
};

async function loadDashboard() {
  const supabase = await createServerSupabase();
  const head = { count: "exact" as const, head: true };
  const [props, published, tours, leads, recent] = await Promise.all([
    supabase.from("properties").select("*", head),
    supabase.from("properties").select("*", head).eq("status", "published"),
    supabase.from("tours").select("*", head),
    supabase.from("leads").select("*", head),
    supabase
      .from("properties")
      .select("id, title, district, city, status, has_tour")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  return {
    properties: props.count ?? 0,
    published: published.count ?? 0,
    tours: tours.count ?? 0,
    leads: leads.count ?? 0,
    recent: recent.data ?? [],
  };
}

export default async function DashboardPage() {
  const c = await loadDashboard();
  const stats = [
    { label: "İlan", value: c.properties, icon: Building2 },
    { label: "Yayında", value: c.published, icon: CheckCircle2 },
    { label: "3B Tur", value: c.tours, icon: Boxes },
    { label: "Talep", value: c.leads, icon: Inbox },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Genel bakış"
        title="Panel"
        description="İlanlarının, turlarının ve gelen taleplerin özeti."
        action={
          <Link href="/properties/new">
            <Button>
              <Plus className="h-4 w-4" />
              Yeni ilan
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-line bg-surface p-4 shadow-soft sm:p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-faint">
                {label}
              </span>
              <Icon className="h-4 w-4 text-accent/80" />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold tabular-nums text-ink">
              {value}
            </p>
          </div>
        ))}
      </div>

      {c.properties === 0 ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col justify-center rounded-2xl border border-line bg-surface/40 p-8">
            <p className="eyebrow mb-3">Başla</p>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              İlk 3B turlu ilanını oluştur
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted">
              Telefonla çektiğin videoyu yükle; sistem otomatik olarak
              gezilebilir bir 3B tura dönüştürsün ve profesyonel ilan sayfanı
              oluştursun.
            </p>
            <div className="mt-6">
              <Link href="/properties/new">
                <Button size="lg">
                  <Plus className="h-4 w-4" />
                  İlan oluştur
                </Button>
              </Link>
            </div>
          </div>
          <TourFrame caption="3B tur burada canlanacak." />
        </div>
      ) : (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              Son ilanlar
            </h2>
            <Link
              href="/properties"
              className="inline-flex items-center gap-1 text-sm text-accent hover:text-accent-strong"
            >
              Tümü <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
            {c.recent.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/properties/${p.id}`}
                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-2/50"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-surface text-accent/80">
                    <Building2 className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium text-ink">{p.title}</p>
                      {p.has_tour ? (
                        <Boxes className="h-3.5 w-3.5 shrink-0 text-accent" />
                      ) : null}
                    </div>
                    <p className="truncate text-sm text-faint">
                      {[p.district, p.city].filter(Boolean).join(", ") || "—"}
                    </p>
                  </div>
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
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
