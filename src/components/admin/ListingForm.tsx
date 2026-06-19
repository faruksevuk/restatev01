"use client";

import Link from "next/link";
import { SubmitButton } from "@/components/admin/ActionButton";
import type { EditableListing } from "@/lib/admin";

const LOCALES: [string, string][] = [
  ["tr", "Türkçe"],
  ["en", "English"],
  ["ar", "العربية"],
  ["ru", "Русский"],
];
const STATUSES = ["draft", "published", "sold", "reserved"];
const TYPES = ["apartment", "villa", "land", "commercial", "building", "office"];

const field =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none";
const label = "mb-1 block text-xs uppercase tracking-wide text-muted";

export function ListingForm({
  action,
  listing,
}: {
  action: (formData: FormData) => void | Promise<void>;
  listing?: EditableListing;
}) {
  const l = listing;
  return (
    <form action={action} className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className={label}>Status</label>
          <select name="status" defaultValue={l?.status ?? "draft"} className={field}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Transaction</label>
          <select name="transaction_type" defaultValue={l?.transaction_type ?? "sale"} className={field}>
            <option value="sale">sale</option>
            <option value="rent">rent</option>
          </select>
        </div>
        <div>
          <label className={label}>Type</label>
          <select name="property_type" defaultValue={l?.property_type ?? "apartment"} className={field}>
            {TYPES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Slug</label>
          <input name="slug" required defaultValue={l?.slug ?? ""} className={field} />
        </div>
        <div>
          <label className={label}>City</label>
          <input name="city" defaultValue={l?.city ?? ""} className={field} />
        </div>
        <div>
          <label className={label}>Price (USD)</label>
          <input name="price" type="number" defaultValue={l?.price ?? ""} className={field} />
        </div>
        <div>
          <label className={label}>Bedrooms</label>
          <input name="bedrooms" type="number" defaultValue={l?.bedrooms ?? ""} className={field} />
        </div>
        <div>
          <label className={label}>Bathrooms</label>
          <input name="bathrooms" type="number" defaultValue={l?.bathrooms ?? ""} className={field} />
        </div>
        <div>
          <label className={label}>Area (m²)</label>
          <input name="area_m2" type="number" defaultValue={l?.area_m2 ?? ""} className={field} />
        </div>
        <div>
          <label className={label}>Latitude</label>
          <input name="lat" type="number" step="any" defaultValue={l?.lat ?? ""} className={field} />
        </div>
        <div>
          <label className={label}>Longitude</label>
          <input name="lng" type="number" step="any" defaultValue={l?.lng ?? ""} className={field} />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className={label}>Cover image URL</label>
          <input
            name="cover_image"
            defaultValue={l?.cover_image ?? ""}
            placeholder="/demo/listing-1.jpg"
            className={field}
          />
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <p className="text-sm text-muted">Content by language</p>
        {LOCALES.map(([loc, name]) => {
          const tr = l?.translations?.[loc];
          return (
            <fieldset key={loc} className="rounded-xl border border-border p-4">
              <legend className="px-2 text-sm text-accent">{name}</legend>
              <div className="flex flex-col gap-3">
                <input name={`title_${loc}`} defaultValue={tr?.title ?? ""} placeholder="Title" className={field} />
                <textarea name={`description_${loc}`} defaultValue={tr?.description ?? ""} placeholder="Description" rows={2} className={field} />
                <input name={`neighborhood_${loc}`} defaultValue={tr?.neighborhood_blurb ?? ""} placeholder="Neighborhood" className={field} />
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="flex items-center gap-4">
        <SubmitButton className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50">
          {l ? "Save changes" : "Create listing"}
        </SubmitButton>
        <Link href="/admin/listings" className="text-sm text-muted transition hover:text-accent">
          Cancel
        </Link>
      </div>
    </form>
  );
}
