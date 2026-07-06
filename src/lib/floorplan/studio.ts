// Object-based ("studio") floor-plan model. Coordinates are in METRES, origin
// top-left, x → right, y → down. Unlike the BSP model (model.ts), rooms here are
// free objects that need NOT tile the footprint, and a room is a *composite* — a
// union of rectangles (`parts`) — so it can be L-shaped / irregular ("şekilsiz").
// This is the model the drag-drop admin studio edits and that a future scan
// pipeline can populate. Three producers → one model → one editor.

export type RoomType =
  | "salon"
  | "ebeveyn"
  | "yatak"
  | "cocuk"
  | "mutfak"
  | "banyo"
  | "ebeveyn_banyo"
  | "wc"
  | "antre"
  | "koridor";

export type Zone = "social" | "private" | "service" | "circ";
export type FurnSym = "bed" | "sofa" | "dolap" | "mutfak" | "masa" | "lavabo" | "tv";
export type Rect = { x: number; y: number; w: number; h: number };

export type RoomObj = { id: string; kind: "room"; type: RoomType; name?: string; parts: Rect[] };
export type BalconyObj = { id: string; kind: "balcony"; name?: string; x: number; y: number; w: number; h: number };
export type FurnObj = { id: string; kind: "furn"; sym: FurnSym; x: number; y: number; w: number; h: number };
export type DoorObj = { id: string; kind: "door"; x: number; y: number; w: number; vertical: boolean; swing: 1 | -1 };
export type WindowObj = { id: string; kind: "window"; x: number; y: number; w: number; vertical: boolean };
export type StudioObj = RoomObj | BalconyObj | FurnObj | DoorObj | WindowObj;

export type StudioPlan = { version: 3; objs: StudioObj[] };

export const RT_LABEL: Record<RoomType, string> = {
  salon: "Salon",
  ebeveyn: "Ebeveyn Yatak Odası",
  yatak: "Yatak Odası",
  cocuk: "Çocuk Odası",
  mutfak: "Mutfak",
  banyo: "Banyo",
  ebeveyn_banyo: "Ebeveyn Banyo",
  wc: "WC",
  antre: "Antre",
  koridor: "Koridor",
};
export const RT_ZONE: Record<RoomType, Zone> = {
  salon: "social",
  ebeveyn: "private",
  yatak: "private",
  cocuk: "private",
  mutfak: "service",
  banyo: "service",
  ebeveyn_banyo: "private",
  wc: "service",
  antre: "circ",
  koridor: "circ",
};
export const RT_ORDER: RoomType[] = [
  "salon", "ebeveyn", "yatak", "cocuk", "mutfak", "banyo", "ebeveyn_banyo", "wc", "antre", "koridor",
];
export const ZONE_FILL: Record<Zone, string> = {
  social: "#eef2ea",
  private: "#f3ede4",
  service: "#e9eff1",
  circ: "#efeadf",
};
export const SYM_LABEL: Record<FurnSym, string> = {
  bed: "Yatak",
  sofa: "Kanepe",
  dolap: "Dolap",
  mutfak: "Mutfak seti",
  masa: "Masa",
  lavabo: "Lavabo / WC",
  tv: "TV",
};

export type PaletteItem = {
  kind: StudioObj["kind"];
  label: string;
  type?: RoomType;
  sym?: FurnSym;
  w: number;
  h: number;
  group: "Ekle" | "Açıklık" | "Mobilya";
};
export const PALETTE: PaletteItem[] = [
  { kind: "room", type: "yatak", label: "Oda", w: 3, h: 3, group: "Ekle" },
  { kind: "room", type: "koridor", label: "Koridor", w: 4, h: 1.4, group: "Ekle" },
  { kind: "balcony", label: "Balkon", w: 3, h: 1.4, group: "Ekle" },
  { kind: "door", label: "Kapı", w: 1.0, h: 0, group: "Açıklık" },
  { kind: "window", label: "Pencere", w: 1.2, h: 0, group: "Açıklık" },
  { kind: "furn", sym: "bed", label: "Yatak", w: 1.6, h: 2.0, group: "Mobilya" },
  { kind: "furn", sym: "sofa", label: "Kanepe", w: 2.2, h: 0.9, group: "Mobilya" },
  { kind: "furn", sym: "dolap", label: "Dolap", w: 1.6, h: 0.6, group: "Mobilya" },
  { kind: "furn", sym: "mutfak", label: "Mutfak", w: 2.4, h: 0.6, group: "Mobilya" },
  { kind: "furn", sym: "masa", label: "Masa", w: 1.4, h: 0.9, group: "Mobilya" },
  { kind: "furn", sym: "lavabo", label: "Lavabo", w: 1.0, h: 0.7, group: "Mobilya" },
  { kind: "furn", sym: "tv", label: "TV", w: 1.4, h: 0.35, group: "Mobilya" },
];

let _c = 0;
export const uid = (): string => `o${++_c}`;

export const fillForType = (t: RoomType): string => ZONE_FILL[RT_ZONE[t]];
export const nameOf = (o: StudioObj): string =>
  o.kind === "room" ? o.name ?? RT_LABEL[o.type] : o.kind === "balcony" ? o.name ?? "Balkon" : "";

// ── geometry ────────────────────────────────────────────────────────────────
export function hitBox(o: StudioObj): Rect {
  if (o.kind === "door" || o.kind === "window") {
    return o.vertical ? { x: o.x - 0.22, y: o.y, w: 0.44, h: o.w } : { x: o.x, y: o.y - 0.22, w: o.w, h: 0.44 };
  }
  if (o.kind === "room") return objBBox(o);
  return { x: o.x, y: o.y, w: o.w, h: o.h };
}
export function rectsOf(o: StudioObj): Rect[] {
  if (o.kind === "room") return o.parts;
  if (o.kind === "balcony" || o.kind === "furn") return [{ x: o.x, y: o.y, w: o.w, h: o.h }];
  return [hitBox(o)];
}
export function objBBox(o: RoomObj): Rect {
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of o.parts) {
    mnx = Math.min(mnx, p.x); mny = Math.min(mny, p.y);
    mxx = Math.max(mxx, p.x + p.w); mxy = Math.max(mxy, p.y + p.h);
  }
  return { x: mnx, y: mny, w: mxx - mnx, h: mxy - mny };
}
export function boundsOf(objs: StudioObj[]): Rect {
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const o of objs) {
    for (const r of rectsOf(o)) {
      mnx = Math.min(mnx, r.x); mny = Math.min(mny, r.y);
      mxx = Math.max(mxx, r.x + r.w); mxy = Math.max(mxy, r.y + r.h);
    }
  }
  if (!isFinite(mnx)) return { x: 0, y: 0, w: 1, h: 1 };
  return { x: mnx, y: mny, w: mxx - mnx, h: mxy - mny };
}
export const roomArea = (o: RoomObj): number => o.parts.reduce((a, p) => a + p.w * p.h, 0);
export function largestPart(o: RoomObj): Rect {
  let b = o.parts[0];
  for (const p of o.parts) if (p.w * p.h > b.w * b.h) b = p;
  return b;
}

export type WallSeg = { x1: number; y1: number; x2: number; y2: number; vertical: boolean; len: number };
export function sharedWall(a: Rect, b: Rect): WallSeg | null {
  const E = 0.06, ax2 = a.x + a.w, ay2 = a.y + a.h, bx2 = b.x + b.w, by2 = b.y + b.h;
  const ov = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0);
  if (Math.abs(ax2 - b.x) < E || Math.abs(bx2 - a.x) < E) {
    const o = ov(a.y, ay2, b.y, by2);
    if (o > E) {
      const x = Math.abs(ax2 - b.x) < E ? ax2 : a.x;
      return { x1: x, y1: Math.max(a.y, b.y), x2: x, y2: Math.min(ay2, by2), vertical: true, len: o };
    }
  }
  if (Math.abs(ay2 - b.y) < E || Math.abs(by2 - a.y) < E) {
    const o2 = ov(a.x, ax2, b.x, bx2);
    if (o2 > E) {
      const y = Math.abs(ay2 - b.y) < E ? ay2 : a.y;
      return { x1: Math.max(a.x, b.x), y1: y, x2: Math.min(ax2, bx2), y2: y, vertical: false, len: o2 };
    }
  }
  return null;
}
export function adjacentRooms(a: RoomObj, b: RoomObj): boolean {
  for (const pa of a.parts) for (const pb of b.parts) {
    const s = sharedWall(pa, pb);
    if (s && s.len > 0.35) return true;
  }
  return false;
}

// ── model ops (return a new objs array) ──────────────────────────────────────
export function mergeRooms(objs: StudioObj[], baseId: string, otherId: string): StudioObj[] {
  const a = objs.find((o) => o.id === baseId);
  const b = objs.find((o) => o.id === otherId);
  if (!a || !b || a.kind !== "room" || b.kind !== "room") return objs;
  a.parts = a.parts.concat(b.parts);
  return objs.filter((o) => o.id !== otherId);
}
export function autoMergeCorridors(objs: StudioObj[]): StudioObj[] {
  let out = objs, go = true;
  while (go) {
    go = false;
    const cs = out.filter((o): o is RoomObj => o.kind === "room" && o.type === "koridor");
    for (let i = 0; i < cs.length && !go; i++)
      for (let j = i + 1; j < cs.length; j++)
        if (adjacentRooms(cs[i], cs[j])) { out = mergeRooms(out, cs[i].id, cs[j].id); go = true; break; }
  }
  return out;
}

const room = (id: string, type: RoomType, name: string | null, x: number, y: number, w: number, h: number): RoomObj => {
  const o: RoomObj = { id, kind: "room", type, parts: [{ x, y, w, h }] };
  if (name) o.name = name;
  return o;
};
// The demo flat: L-shaped footprint with a room added later ("sonradan").
// IDs are STABLE literals (not uid()) — defaultTemplate must be a pure function so
// SSR and client hydration produce identical output. uid() is for runtime additions.
export function defaultTemplate(): StudioObj[] {
  return [
    room("salon", "salon", null, 0, 0, 5, 5),
    room("mutfak", "mutfak", null, 5, 0, 3.4, 3),
    { id: "balkon", kind: "balcony", name: "Balkon", x: 8.4, y: 0, w: 1.6, h: 3 },
    room("koridor", "koridor", null, 5, 3, 3.4, 2),
    room("ebeveyn", "ebeveyn", null, 0, 5, 4, 3.4),
    room("banyo", "banyo", null, 4, 5, 2.2, 3.4),
    room("yatak", "yatak", null, 6.2, 5, 2.2, 3.4),
    room("calisma", "cocuk", "Çalışma (sonradan)", 8.4, 3, 2.8, 3.2),
    { id: "f-sofa", kind: "furn", sym: "sofa", x: 0.35, y: 0.5, w: 2.4, h: 0.9 },
    { id: "f-tv", kind: "furn", sym: "tv", x: 0.5, y: 4.1, w: 1.4, h: 0.35 },
    { id: "f-masa", kind: "furn", sym: "masa", x: 3.0, y: 2.0, w: 1.5, h: 1.0 },
    { id: "f-mutfak", kind: "furn", sym: "mutfak", x: 5.2, y: 0.15, w: 2.8, h: 0.6 },
    { id: "f-bed1", kind: "furn", sym: "bed", x: 0.5, y: 5.7, w: 1.7, h: 2.1 },
    { id: "f-bed2", kind: "furn", sym: "bed", x: 6.5, y: 5.7, w: 1.7, h: 2.0 },
    { id: "f-lavabo", kind: "furn", sym: "lavabo", x: 4.4, y: 5.4, w: 1.2, h: 0.7 },
    { id: "f-dolap", kind: "furn", sym: "dolap", x: 2.4, y: 7.75, w: 1.4, h: 0.5 },
    { id: "d-entry", kind: "door", x: 0, y: 2.0, w: 1.0, vertical: true, swing: 1 },
    { id: "d-salon", kind: "door", x: 5, y: 3.4, w: 0.9, vertical: true, swing: -1 },
    { id: "d-ebeveyn", kind: "door", x: 1.0, y: 5, w: 0.9, vertical: false, swing: 1 },
    { id: "d-banyo", kind: "door", x: 5.2, y: 5, w: 0.85, vertical: false, swing: 1 },
    { id: "d-yatak", kind: "door", x: 6.6, y: 5, w: 0.85, vertical: false, swing: 1 },
    { id: "d-calisma", kind: "door", x: 8.4, y: 3.4, w: 0.85, vertical: true, swing: 1 },
    { id: "d-balkon", kind: "door", x: 8.4, y: 1.0, w: 1.2, vertical: true, swing: -1 },
    { id: "w-salon", kind: "window", x: 1.5, y: 0, w: 1.4, vertical: false },
    { id: "w-salonL", kind: "window", x: 0, y: 3.6, w: 1.2, vertical: true },
    { id: "w-ebeveyn", kind: "window", x: 1.0, y: 8.4, w: 1.4, vertical: false },
    { id: "w-yatak", kind: "window", x: 6.6, y: 8.4, w: 1.2, vertical: false },
    { id: "w-calisma", kind: "window", x: 11.2, y: 4.0, w: 1.2, vertical: true },
  ];
}

export const gridSnap = (v: number): number => Math.round(v / 0.1) * 0.1;
export const fmtM = (n: number): string => n.toFixed(1).replace(".", ",");
