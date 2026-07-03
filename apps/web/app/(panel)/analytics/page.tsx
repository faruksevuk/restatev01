import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Eye, Boxes, Inbox, Share2, TrendingUp } from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { EmptyState } from "@/components/panel/empty-state";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { RevealItem } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Analitik" };
export const dynamic = "force-dynamic";

type Ev = {
  type: "page_view" | "tour_open" | "lead" | "share";
  property_id: string | null;
  ts: string;
  meta: Record<string, unknown> | null;
};

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default async function AnalyticsPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: events }, { data: props }] = await Promise.all([
    supabase
      .from("analytics_events")
      .select("type, property_id, ts, meta")
      // Exclude web-vital rows server-side so the 5000-row window holds real
      // events (web-vitals are stored as page_view + meta.web_vital).
      .filter("meta->>web_vital", "is", null)
      .order("ts", { ascending: false })
      .limit(5000),
    // Owner-scoped name map (properties_select RLS also exposes others' published).
    supabase.from("properties").select("id, title, slug").eq("agent_id", user.id),
  ]);

  const evs = (events ?? []) as Ev[];
  // Pure page views exclude web-vitals rows (stored as page_view + meta.web_vital).
  const isVital = (e: Ev) => e.type === "page_view" && e.meta?.web_vital != null;
  const real = evs.filter((e) => !isVital(e));

  const totals = { page_view: 0, tour_open: 0, lead: 0, share: 0 };
  for (const e of real) totals[e.type]++;

  const conversion =
    totals.page_view > 0
      ? Math.round((totals.lead / totals.page_view) * 1000) / 10
      : 0;

  const cards = [
    { label: "Görüntülenme", value: totals.page_view, icon: Eye },
    { label: "Tur açılışı", value: totals.tour_open, icon: Boxes },
    { label: "Talep", value: totals.lead, icon: Inbox },
    { label: "Paylaşım", value: totals.share, icon: Share2 },
  ];

  // Per-property breakdown
  const nameById = new Map((props ?? []).map((p) => [p.id, p]));
  const perProp = new Map<string, { views: number; tours: number; leads: number }>();
  for (const e of real) {
    if (!e.property_id) continue;
    const row = perProp.get(e.property_id) ?? { views: 0, tours: 0, leads: 0 };
    if (e.type === "page_view") row.views++;
    else if (e.type === "tour_open") row.tours++;
    else if (e.type === "lead") row.leads++;
    perProp.set(e.property_id, row);
  }
  const propRows = [...perProp.entries()]
    .map(([id, v]) => ({ prop: nameById.get(id), ...v }))
    .filter((r) => r.prop)
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  // Last 14-day views trend
  const days: { key: string; label: string; views: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    days.push({ key: dayKey(d), label: `${d.getUTCDate()}`, views: 0 });
  }
  const dayIdx = new Map(days.map((d, i) => [d.key, i]));
  for (const e of real) {
    if (e.type !== "page_view") continue;
    const i = dayIdx.get(e.ts.slice(0, 10));
    if (i != null) days[i].views++;
  }
  const maxDay = Math.max(1, ...days.map((d) => d.views));

  const hasData = real.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Ölçüm"
        title="Analitik"
        description="İlanlarının görüntülenme, tur açılışı ve talep performansı."
      />

      {!hasData ? (
        <EmptyState
          icon={TrendingUp}
          title="Henüz veri yok"
          description="İlanların görüntülendikçe ve tur açıldıkça metrikler burada birikir."
        />
      ) : (
        <div className="space-y-8">
          <StaggerGroup className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {cards.map(({ label, value, icon: Icon }) => (
              <RevealItem key={label} className="h-full">
                <Card className="h-full gap-0 rounded-[22px] p-5 shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-faint">
                      {label}
                    </span>
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-lime-100 text-lime-700">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-4xl font-bold tabular-nums text-ink">
                    <CountUp to={value} />
                  </p>
                </Card>
              </RevealItem>
            ))}
          </StaggerGroup>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            {/* 14-day trend */}
            <Card className="gap-0 rounded-2xl p-5 shadow-soft">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Son 14 gün · görüntülenme
                </h2>
              </div>
              <div className="flex h-40 items-end gap-1 sm:gap-1.5">
                {days.map((d, i) => (
                  <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className="w-full rounded-t bg-accent/80"
                        style={{ height: `${(d.views / maxDay) * 100}%`, minHeight: d.views ? 4 : 0 }}
                        title={`${d.views} görüntülenme`}
                      />
                    </div>
                    <span
                      className={
                        "text-[10px] text-faint " +
                        (i % 2 === 1 ? "hidden sm:block" : "")
                      }
                    >
                      {d.label}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Conversion */}
            <Card className="gap-0 rounded-2xl p-5 shadow-soft">
              <h2 className="font-display text-lg font-semibold text-ink">
                Dönüşüm
              </h2>
              <p className="mt-4 font-display text-5xl font-bold text-lime-700">
                <CountUp to={conversion} decimals={1} prefix="%" />
              </p>
              <p className="mt-1 text-sm text-muted">
                Görüntülenme başına talep oranı
              </p>
              <p className="mt-4 text-xs text-faint">
                {totals.lead} talep / {totals.page_view} görüntülenme
              </p>
            </Card>
          </div>

          {/* Per-property table */}
          {propRows.length > 0 ? (
            <Card className="gap-0 overflow-x-auto rounded-2xl py-0 shadow-soft">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-faint">
                    <th className="px-5 py-3 font-medium">İlan</th>
                    <th className="px-4 py-3 text-right font-medium">Görüntülenme</th>
                    <th className="px-4 py-3 text-right font-medium">Tur</th>
                    <th className="px-4 py-3 text-right font-medium">Talep</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {propRows.map((r) => (
                    <tr key={r.prop!.id}>
                      <td className="max-w-0 truncate px-5 py-3 text-ink">
                        {r.prop!.title}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-muted">{r.views}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-muted">{r.tours}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-muted">{r.leads}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ) : null}
        </div>
      )}
    </div>
  );
}
