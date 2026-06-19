import Link from "next/link";
import { getDashboardStats, getLeads } from "@/lib/admin";
import { Stat, Badge, MockBadge, intentLabel } from "@/components/admin/ui";

export default async function AdminDashboard() {
  const [stats, leads] = await Promise.all([getDashboardStats(), getLeads()]);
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
        <Stat
          label="New leads"
          value={stats.leads.fresh}
          sub={`${stats.leads.total} total`}
        />
        <Stat label="Upcoming viewings" value={stats.viewings.upcoming} />
        <Stat label="Closed" value={stats.listings.closed} sub="sold / reserved" />
      </div>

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
                <th className="hidden px-4 py-3 text-start font-medium sm:table-cell">
                  Message
                </th>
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

      <div className="flex items-center gap-3">
        <MockBadge note="Dashboard widgets read live data; CRUD is phase 2" />
      </div>
    </div>
  );
}
