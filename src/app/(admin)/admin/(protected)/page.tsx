import Link from "next/link";
import { getDashboardStats, getLeads, getAdminListings } from "@/lib/admin";
import { getAnalytics } from "@/lib/analytics";
import { Stat, Badge, intentLabel } from "@/components/admin/ui";
import { TrafficChart } from "@/components/admin/charts/TrafficChart";
import { BarList } from "@/components/admin/charts/BarList";

function Delta({ pct }: { pct: number }) {
  const up = pct >= 0;
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        up ? "bg-emerald-500/12 text-emerald-700" : "bg-rose-500/12 text-rose-700"
      }`}
    >
      {up ? "▲" : "▼"} {Math.abs(pct)}%
    </span>
  );
}

export default async function AdminDashboard() {
  const [stats, leads, listings] = await Promise.all([
    getDashboardStats(),
    getLeads(),
    getAdminListings(),
  ]);
  const analytics = getAnalytics(
    listings.map((l) => ({ title: l.title, slug: l.slug })),
    new Date(),
  );
  const recent = leads.slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl">Dashboard</h1>
        <p className="mt-1 text-muted">Overview of your portfolio and pipeline.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Listings"
          value={stats.listings.total}
          sub={`${stats.listings.published} published · ${stats.listings.draft} draft`}
        />
        <Stat label="New leads" value={stats.leads.fresh} sub={`${stats.leads.total} total`} />
        <Stat label="Upcoming viewings" value={stats.viewings.upcoming} />
        <Stat label="Closed" value={stats.listings.closed} sub="sold / reserved" />
      </div>

      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl">Audience</h2>
            <p className="text-sm text-muted">Last 30 days · website traffic</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted">Visitors</p>
            <div className="mt-2 flex items-center gap-2">
              <p className="font-display text-4xl text-accent">
                {analytics.totalVisitors.toLocaleString()}
              </p>
              <Delta pct={analytics.visitorsDeltaPct} />
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted">Page views</p>
            <div className="mt-2 flex items-center gap-2">
              <p className="font-display text-4xl text-accent">
                {analytics.totalViews.toLocaleString()}
              </p>
              <Delta pct={analytics.viewsDeltaPct} />
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted">Avg. session</p>
            <p className="mt-2 font-display text-4xl text-accent">{analytics.avgSessionLabel}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <TrafficChart series={analytics.series} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-muted">
              Traffic sources
            </h3>
            <BarList data={analytics.sources} />
          </div>
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-muted">
              Audience language
            </h3>
            <BarList data={analytics.byLanguage} />
          </div>
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-muted">
              Top listings
            </h3>
            <ul className="flex flex-col gap-3 text-sm">
              {analytics.topListings.map((l, i) => (
                <li key={l.slug} className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="text-muted">{i + 1}</span>
                    <span className="truncate">{l.title}</span>
                  </span>
                  <span className="shrink-0 text-muted">{l.views.toLocaleString()} views</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl">Recent leads</h2>
          <Link href="/admin/leads" className="text-sm text-muted hover:text-accent">
            View all →
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-card text-start text-muted">
              <tr>
                <th className="px-4 py-3 text-start font-medium">Name</th>
                <th className="px-4 py-3 text-start font-medium">Intent</th>
                <th className="hidden px-4 py-3 text-start font-medium sm:table-cell">Message</th>
                <th className="px-4 py-3 text-start font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((l) => (
                <tr key={l.id} className="border-t border-border">
                  <td className="px-4 py-3">{l.name}</td>
                  <td className="px-4 py-3 text-muted">{intentLabel(l.intent)}</td>
                  <td className="hidden max-w-xs truncate px-4 py-3 text-muted sm:table-cell">
                    {l.message}
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={l.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
