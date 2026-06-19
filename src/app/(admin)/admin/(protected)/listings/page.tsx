import { getAdminListings } from "@/lib/admin";
import { Badge, MockBadge } from "@/components/admin/ui";
import { PriceTag } from "@/components/PriceTag";

export default async function AdminListingsPage() {
  const listings = await getAdminListings();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Listings</h1>
          <p className="mt-1 text-muted">Your portfolio.</p>
        </div>
        <span className="cursor-not-allowed rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background opacity-50">
          + New listing
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-card text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-medium">Title</th>
              <th className="px-4 py-3 text-start font-medium">Type</th>
              <th className="px-4 py-3 text-start font-medium">Deal</th>
              <th className="hidden px-4 py-3 text-start font-medium sm:table-cell">
                City
              </th>
              <th className="px-4 py-3 text-start font-medium">Price</th>
              <th className="px-4 py-3 text-start font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l.id} className="border-t border-border">
                <td className="px-4 py-3">{l.title}</td>
                <td className="px-4 py-3 capitalize text-muted">{l.property_type}</td>
                <td className="px-4 py-3 capitalize text-muted">
                  {l.transaction_type}
                </td>
                <td className="hidden px-4 py-3 text-muted sm:table-cell">{l.city}</td>
                <td className="px-4 py-3">
                  <PriceTag usd={l.price} locale="en" />
                </td>
                <td className="px-4 py-3">
                  <Badge value={l.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <MockBadge note="Create / edit / media manager / location pin wired in phase 2" />
    </div>
  );
}
