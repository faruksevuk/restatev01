"use client";

import { useState, type ReactNode } from "react";
import { generateFloorPlan } from "@/lib/floorplan/generate";
import type { FloorPlan } from "@/lib/floorplan/model";
import {
  TEMPLATE_LABELS,
  type FloorPlanInput,
  type TemplateId,
  type Facade,
  type Orientation,
  type KitchenType,
} from "@/lib/floorplan/types";

const TEMPLATES: TemplateId[] = ["rect-h", "rect-v", "square", "l-shape", "detached"];
const ROOM_TYPES = ["1+1", "2+1", "3+1", "3+2", "4+1", "4+2", "5+1"];
const KITCHENS: { v: KitchenType; label: string }[] = [
  { v: "american", label: "Amerikan" },
  { v: "open", label: "Açık" },
  { v: "closed", label: "Kapalı" },
];
const FACADES: { v: Facade; label: string }[] = [
  { v: "top", label: "Üst" },
  { v: "right", label: "Sağ" },
  { v: "bottom", label: "Alt" },
  { v: "left", label: "Sol" },
];
const ORIENTS: { v: Orientation; label: string }[] = [
  { v: "N", label: "Üst" },
  { v: "E", label: "Sağ" },
  { v: "S", label: "Alt" },
  { v: "W", label: "Sol" },
];

const field =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none";
const lbl = "mb-1 block text-xs uppercase tracking-wide text-muted";

function ShapeIcon({ t, active }: { t: TemplateId; active: boolean }) {
  const c = active ? "#1f4a44" : "#6c6557";
  const shapes: Record<TemplateId, ReactNode> = {
    "rect-h": <rect x="4" y="10" width="40" height="20" rx="1" fill="none" stroke={c} strokeWidth="2" />,
    "rect-v": <rect x="14" y="4" width="20" height="32" rx="1" fill="none" stroke={c} strokeWidth="2" />,
    square: <rect x="10" y="6" width="28" height="28" rx="1" fill="none" stroke={c} strokeWidth="2" />,
    "l-shape": (
      <path d="M6 6 L26 6 L26 22 L42 22 L42 34 L6 34 Z" fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round" />
    ),
    detached: (
      <>
        <rect x="10" y="6" width="28" height="28" rx="1" fill="none" stroke={c} strokeWidth="2" strokeDasharray="3 3" />
        <rect x="16" y="12" width="16" height="16" fill="none" stroke={c} strokeWidth="1" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 48 40" className="h-10 w-12">
      {shapes[t]}
    </svg>
  );
}

export function FloorplanWizard({ onGenerate }: { onGenerate: (p: FloorPlan) => void }) {
  const [input, setInput] = useState<FloorPlanInput>({
    template: "rect-h",
    grossM2: 130,
    netM2: 110,
    roomType: "3+1",
    bathrooms: 1,
    masterBath: true,
    kitchen: "closed",
    facades: [],
    orientation: "N",
    balconies: 1,
  });
  const set = (patch: Partial<FloorPlanInput>) => setInput((v) => ({ ...v, ...patch }));
  const toggleFacade = (f: Facade) =>
    set({
      facades: input.facades.includes(f)
        ? input.facades.filter((x) => x !== f)
        : [...input.facades, f],
    });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className={lbl}>1 · Ev şekli</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {TEMPLATES.map((t) => {
            const active = input.template === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => set({ template: t })}
                className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition ${
                  active ? "border-accent bg-accent/[0.05] ring-1 ring-accent" : "border-border bg-card hover:border-accent/50"
                }`}
              >
                <ShapeIcon t={t} active={active} />
                <span className="text-[11px] leading-tight">{TEMPLATE_LABELS[t]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className={lbl}>2 · Brüt m²</label>
          <input
            type="number"
            value={input.grossM2}
            onChange={(e) => set({ grossM2: +e.target.value })}
            className={field}
          />
        </div>
        <div>
          <label className={lbl}>Net m²</label>
          <input
            type="number"
            value={input.netM2}
            onChange={(e) => set({ netM2: +e.target.value })}
            className={field}
          />
        </div>
        <div>
          <label className={lbl}>3 · Oda tipi</label>
          <select value={input.roomType} onChange={(e) => set({ roomType: e.target.value })} className={field}>
            {ROOM_TYPES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={lbl}>4 · Banyo sayısı</label>
          <select
            value={input.bathrooms}
            onChange={(e) => set({ bathrooms: +e.target.value })}
            className={field}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={lbl}>Ebeveyn banyosu</label>
          <select
            value={input.masterBath ? "1" : "0"}
            onChange={(e) => set({ masterBath: e.target.value === "1" })}
            className={field}
          >
            <option value="1">Var</option>
            <option value="0">Yok</option>
          </select>
        </div>
        <div>
          <label className={lbl}>5 · Mutfak</label>
          <select
            value={input.kitchen}
            onChange={(e) => set({ kitchen: e.target.value as KitchenType })}
            className={field}
          >
            {KITCHENS.map((k) => (
              <option key={k.v} value={k.v}>{k.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={lbl}>6 · Kuzey yönü</label>
          <select
            value={input.orientation}
            onChange={(e) => set({ orientation: e.target.value as Orientation })}
            className={field}
          >
            {ORIENTS.map((o) => (
              <option key={o.v} value={o.v}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={lbl}>7 · Balkon</label>
          <select
            value={input.balconies}
            onChange={(e) => set({ balconies: +e.target.value })}
            className={field}
          >
            {[0, 1, 2, 3].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <p className={lbl}>Dış cepheler (pencereler) — boş bırakılırsa şablona göre</p>
        <div className="flex flex-wrap gap-2">
          {FACADES.map((f) => {
            const on = input.facades.includes(f.v);
            return (
              <button
                key={f.v}
                type="button"
                onClick={() => toggleFacade(f.v)}
                className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                  on ? "border-accent bg-accent text-background" : "border-border bg-card hover:border-accent/50"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onGenerate(generateFloorPlan(input))}
        className="self-start rounded-full bg-accent px-7 py-3 text-sm font-medium text-background transition hover:opacity-90"
      >
        Planı oluştur →
      </button>
    </div>
  );
}
