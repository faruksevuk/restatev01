import Link from "next/link";
import { getAdminListings } from "@/lib/admin";
import { Badge } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ActionButton";
import { PriceTag } from "@/components/PriceTag";
import { deleteListing } from "./actions";

export default async function AdminListingsPage() {
  const listings = await getAdminListings();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Listings</h1>
          <p className="mt-1 text-muted">Your portfolio.</p>
        </div>
        <Link
          href="/admin/listings/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition hover:opacity-90"
        >
          + New listing
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-card text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-medium">Title</th>
              <th className="px-4 py-3 text-start font-medium">Type</th>
              <th className="px-4 py-3 text-start font-medium">Deal</th>
              <th className="hidden px-4 py-3 text-start font-medium sm:table-cell">City</th>
              <th className="px-4 py-3 text-start font-medium">Price</th>
              <th className="px-4 py-3 text-start font-medium">Status</th>
              <th className="px-4 py-3 text-end font-medium">Manage</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l.id} className="border-t border-border">
                <td className="px-4 py-3">{l.title}</td>
                <td className="px-4 py-3 capitalize text-muted">{l.property_type}</td>
                <td className="px-4 py-3 capitalize text-muted">{l.transaction_type}</td>
                <td className="hidden px-4 py-3 text-muted sm:table-cell">{l.city}</td>
                <td className="px-4 py-3">
                  <PriceTag usd={l.price} locale="en" />
                </td>
                <td className="px-4 py-3">
                  <Badge value={l.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/admin/listings/${l.id}`}
                      className="text-accent hover:underline"
                    >
                      Edit
                    </Link>
                    <form action={deleteListing.bind(null, l.id)}>
                      <ConfirmButton
                        confirm="Delete this listing?"
                        className="text-rose-600 hover:underline"
                      >
                        Delete
                      </ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
