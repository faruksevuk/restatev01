"use client";

import { useRef, useState } from "react";
import { StudioEditor } from "./StudioEditor.client";
import { saveStudioPlan } from "@/app/(admin)/admin/(protected)/floorplan/actions";
import { defaultTemplate, type StudioObj } from "@/lib/floorplan/studio";

export function FloorplanTool({
  listings,
}: {
  listings: { id: string; title: string }[];
}) {
  const objsRef = useRef<StudioObj[]>(defaultTemplate());
  const [listingId, setListingId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!listingId) return;
    setSaving(true);
    setSaved(null);
    setError(null);
    try {
      const res = await saveStudioPlan(listingId, { version: 3, objs: objsRef.current });
      if (res.ok) setSaved(res.url);
      else setError("Kaydedilemedi.");
    } catch {
      setError("Bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <StudioEditor onChange={(o) => { objsRef.current = o; }} />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
        <span className="text-sm font-medium">İlana kaydet:</span>
        <select
          value={listingId}
          onChange={(e) => setListingId(e.target.value)}
          className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none"
        >
          <option value="">— ilan seç —</option>
          {listings.map((l) => (
            <option key={l.id} value={l.id}>{l.title}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={save}
          disabled={!listingId || saving}
          className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Kaydediliyor…" : "Kaydet"}
        </button>
        {saved && (
          <a href={saved} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">
            Kaydedildi · planı aç ↗
          </a>
        )}
        {error && <span className="text-sm text-rose-600">{error}</span>}
      </div>
    </div>
  );
}
