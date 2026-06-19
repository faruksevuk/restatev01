import { notFound } from "next/navigation";
import { ListingForm } from "@/components/admin/ListingForm";
import { ConfirmButton } from "@/components/admin/ActionButton";
import { UploadButton } from "@/components/admin/UploadButton";
import { MediaLabelInput } from "@/components/admin/MediaLabelInput";
import { getListingForEdit } from "@/lib/admin";
import { getListingMedia } from "@/lib/listings";
import { updateListing, deleteListing } from "../actions";
import { uploadMedia, deleteMedia, setCover, setMediaLabel } from "../media-actions";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getListingForEdit(id);
  if (!listing) notFound();
  const media = await getListingMedia(id);

  return (
    <div className="flex max-w-4xl flex-col gap-8">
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

      <section>
        <h2 className="text-xl">Photos</h2>
        <p className="mt-1 text-sm text-muted">
          Upload photos, choose the cover, or remove any. Add an optional label
          (e.g. Kitchen, Master bedroom) — it shows on the listing gallery.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {media.map((m) => (
            <div
              key={m.id}
              className="overflow-hidden rounded-md border border-border"
            >
              <div className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url ?? ""} alt="" className="aspect-square w-full object-cover" />
                {m.url === listing.cover_image && (
                  <span className="absolute start-1 top-1 rounded bg-accent px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-background">
                    cover
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-foreground/75 px-1.5 py-1 opacity-0 transition group-hover:opacity-100">
                  <form action={setCover.bind(null, id, m.url ?? "")}>
                    <button className="text-[11px] text-background hover:underline">Cover</button>
                  </form>
                  <form action={deleteMedia.bind(null, id, m.id)}>
                    <button className="text-[11px] text-background hover:underline">Delete</button>
                  </form>
                </div>
              </div>
              <MediaLabelInput
                action={setMediaLabel.bind(null, id, m.id)}
                defaultValue={m.label ?? ""}
              />
            </div>
          ))}
          <div className="flex items-center justify-center rounded-md border border-dashed border-border p-2">
            <UploadButton action={uploadMedia.bind(null, id)} label="+ Upload" />
          </div>
        </div>
      </section>

      <ListingForm action={updateListing.bind(null, id)} listing={listing} />
    </div>
  );
}
