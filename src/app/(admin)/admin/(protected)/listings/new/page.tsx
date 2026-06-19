import { ListingForm } from "@/components/admin/ListingForm";
import { createListing } from "../actions";

export default function NewListingPage() {
  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <h1 className="text-3xl">New listing</h1>
      <ListingForm action={createListing} />
    </div>
  );
}
