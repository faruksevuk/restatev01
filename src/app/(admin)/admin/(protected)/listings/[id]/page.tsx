import { notFound } from "next/navigation";
import { ListingForm } from "@/components/admin/ListingForm";
import { ConfirmButton } from "@/components/admin/ActionButton";
import { getListingForEdit } from "@/lib/admin";
import { updateListing, deleteListing } from "../actions";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getListingForEdit(id);
  if (!listing) notFound();

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl">Edit listing</h1>
        <form action={deleteListing.bind(null, id)}>
          <ConfirmButton
            confirm="Delete this listing? This cannot be undone."
            className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-600 transition hover:bg-rose-500/10"
          >
            Delete
          </ConfirmButton>
        </form>
      </div>
      <ListingForm action={updateListing.bind(null, id)} listing={listing} />
    </div>
  );
}
