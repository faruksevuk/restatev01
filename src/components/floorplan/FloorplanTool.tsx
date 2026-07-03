"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { FloorplanWizard } from "./FloorplanWizard";
import { saveFloorplan } from "@/app/(admin)/admin/(protected)/floorplan/actions";
import type { FloorPlan } from "@/lib/floorplan/types";

const FloorplanEditor = dynamic(
  () => import("./FloorplanEditor.client").then((m) => m.FloorplanEditor),
  { ssr: false, loading: () => <p className="text-sm text-muted">Editör yükleniyor…</p> },
);

export function FloorplanTool({
  listings,
}: {
  listings: { id: string; title: string }[];
}) {
  const [plan, setPlan] = useState<FloorPlan | null>(null);
  const [listingId, setListingId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!plan || !listingId) return;
    setSaving(true);
    setSaved(null);
    setError(null);
    try {
      const res = await saveFloorplan(listingId, plan);
      if (res.ok) setSaved(res.url);
      else setError("Kaydedilemedi.");
    } catch {
      setError("Bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  }

  if (!plan) return <FloorplanWizard onGenerate={setPlan} />;

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={() => {
          setPlan(null);
          setSaved(null);
        }}
        className="self-start text-sm text-muted transition hover:text-accent"
      >
        ← Yeni plan
      </button>

      <FloorplanEditor plan={plan} onPlanChange={setPlan} />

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
