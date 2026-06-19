"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { SubmitButton } from "@/components/admin/ActionButton";
import { translateFields } from "@/app/(admin)/admin/(protected)/listings/translate-actions";
import type { EditableListing } from "@/lib/admin";

const LOCALES: [string, string][] = [
  ["tr", "Türkçe"],
  ["en", "English"],
  ["ar", "العربية"],
  ["ru", "Русский"],
];
const LOCALE_NAME = Object.fromEntries(LOCALES) as Record<string, string>;
const RTL = new Set(["ar"]);
const STATUSES = ["draft", "published", "sold", "reserved"];
const TYPES = ["apartment", "villa", "land", "commercial", "building", "office"];

const field =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none";
const label = "mb-1 block text-xs uppercase tracking-wide text-muted";

type Fields = { title: string; description: string; neighborhood: string };
type Content = Record<string, Fields>;

export function ListingForm({
  action,
  listing,
}: {
  action: (formData: FormData) => void | Promise<void>;
  listing?: EditableListing;
}) {
  const l = listing;
  const [primary, setPrimary] = useState("tr");
  const [showOthers, setShowOthers] = useState(false);
  const [translating, startTranslate] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const [content, setContent] = useState<Content>(() => {
    const init: Content = {};
    for (const [loc] of LOCALES) {
      const tr = l?.translations?.[loc];
      init[loc] = {
        title: tr?.title ?? "",
        description: tr?.description ?? "",
        neighborhood: tr?.neighborhood_blurb ?? "",
      };
    }
    return init;
  });

  const set = (loc: string, key: keyof Fields, val: string) =>
    setContent((c) => ({ ...c, [loc]: { ...c[loc], [key]: val } }));

  const p = content[primary];
  const primaryEmpty = !p.title.trim() && !p.description.trim() && !p.neighborhood.trim();

  function autoTranslate() {
    setErr(null);
    startTranslate(async () => {
      try {
        const res = (await translateFields(primary, content[primary])) as Content;
        setContent((c) => ({ ...c, ...res }));
        setShowOthers(true);
      } catch {
        setErr("Translation failed — please try again or fill the languages manually.");
      }
    });
  }

  const others = LOCALES.filter(([loc]) => loc !== primary);

  // A plain render function (NOT a nested component) so the inputs are not
  // remounted on every keystroke — that would drop focus from controlled fields.
  const renderFields = (loc: string) => (
    <div className="flex flex-col gap-3" dir={RTL.has(loc) ? "rtl" : "ltr"}>
      <input
        value={content[loc].title}
        onChange={(e) => set(loc, "title", e.target.value)}
        placeholder="Title"
        className={field}
      />
      <textarea
        value={content[loc].description}
        onChange={(e) => set(loc, "description", e.target.value)}
        placeholder="Description"
        rows={3}
        className={field}
      />
      <input
        value={content[loc].neighborhood}
        onChange={(e) => set(loc, "neighborhood", e.target.value)}
        placeholder="Neighborhood"
        className={field}
      />
    </div>
  );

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
        <div>
          <label className={label}>Ada No (land)</label>
          <input name="ada_no" defaultValue={l?.ada_no ?? ""} className={field} />
        </div>
        <div>
          <label className={label}>Parsel No (land)</label>
          <input name="parsel_no" defaultValue={l?.parsel_no ?? ""} className={field} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Content</p>
            <p className="text-xs text-muted">
              Write in one language, then auto-translate the rest.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted">Writing in</label>
            <select
              value={primary}
              onChange={(e) => setPrimary(e.target.value)}
              className="rounded-md border border-border bg-background px-2 py-2 text-sm focus:border-accent focus:outline-none"
            >
              {LOCALES.map(([loc, name]) => (
                <option key={loc} value={loc}>{name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={autoTranslate}
              disabled={translating || primaryEmpty}
              className="rounded-lg border border-accent px-3 py-2 text-xs font-medium text-accent transition hover:bg-accent/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {translating ? "Translating…" : "Auto-translate ✨"}
            </button>
          </div>
        </div>
        {err && <p className="text-xs text-rose-600">{err}</p>}

        <fieldset className="rounded-xl border border-accent/40 bg-accent/[0.03] p-4">
          <legend className="px-2 text-sm text-accent">
            {LOCALE_NAME[primary]} · primary
          </legend>
          {renderFields(primary)}
        </fieldset>

        <div className="overflow-hidden rounded-xl border border-border">
          <button
            type="button"
            onClick={() => setShowOthers((s) => !s)}
            className="flex w-full items-center justify-between px-4 py-3 text-sm transition hover:bg-card"
          >
            <span>
              Other languages <span className="text-muted">({others.length})</span>
            </span>
            <span className="text-xs text-muted">{showOthers ? "Hide ▲" : "Show ▼"}</span>
          </button>
          {showOthers && (
            <div className="flex flex-col gap-4 border-t border-border p-4">
              {others.map(([loc, name]) => (
                <fieldset key={loc} className="rounded-lg border border-border p-3">
                  <legend className="px-2 text-xs text-muted">{name}</legend>
                  {renderFields(loc)}
                </fieldset>
              ))}
            </div>
          )}
        </div>

        {/* Always-present hidden inputs so every locale submits even when the
            "other languages" panel is collapsed (and so visible inputs stay
            name-free, avoiding duplicate form fields). */}
        {LOCALES.map(([loc]) => (
          <div key={loc} hidden aria-hidden>
            <input type="hidden" name={`title_${loc}`} value={content[loc].title} readOnly />
            <input
              type="hidden"
              name={`description_${loc}`}
              value={content[loc].description}
              readOnly
            />
            <input
              type="hidden"
              name={`neighborhood_${loc}`}
              value={content[loc].neighborhood}
              readOnly
            />
          </div>
        ))}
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
