import {
  leafRects,
  sharedWall,
  type Door,
  type FloorPlan,
  type Leaf,
  type Node,
  type PlacedLeaf,
} from "./model";
import {
  ROOM_LABELS,
  ROOM_ZONE,
  type FloorPlanInput,
  type Rect,
  type RoomType,
  type Zone,
} from "./types";

const CORR = 1.4;
const ANTRE = 1.7;
const DOOR_W = 0.9;
const ENTRY_W = 1.05;

type Spec = { type: RoomType; label: string; weight: number; zone: Zone };

function parseRoomType(rt: string): { bedrooms: number; salons: number } {
  const m = rt.match(/(\d+)\s*\+\s*(\d+)/);
  if (!m) return { bedrooms: 2, salons: 1 };
  return { bedrooms: Math.max(0, +m[1]), salons: Math.max(1, +m[2]) };
}

function roomProgram(input: FloorPlanInput): Spec[] {
  const { bedrooms, salons } = parseRoomType(input.roomType);
  const specs: Spec[] = [];
  const add = (type: RoomType, weight: number) => specs.push({ type, label: ROOM_LABELS[type], weight, zone: ROOM_ZONE[type] });
  for (let i = 0; i < salons; i++) add("salon", 1.9);
  const openKitchen = input.kitchen !== "closed";
  specs.push({ type: "mutfak", label: ROOM_LABELS.mutfak, weight: openKitchen ? 0.75 : 1.0, zone: openKitchen ? "social" : "service" });
  for (let i = 0; i < bedrooms; i++) {
    if (i === 0) add("ebeveyn", 1.35);
    else if (bedrooms >= 3 && i === bedrooms - 1) add("cocuk", 0.95);
    else add("yatak", 1.05);
  }
  const baths = Math.max(1, input.bathrooms);
  if (input.masterBath) {
    add("ebeveyn_banyo", 0.42);
    for (let i = 1; i < baths; i++) add("banyo", 0.5);
  } else {
    for (let i = 0; i < baths; i++) add("banyo", 0.5);
  }
  return specs;
}

function footprintRect(input: FloorPlanInput): Rect {
  const A = Math.max(24, input.netM2);
  const ratio = input.template === "square" || input.template === "detached" ? 1 : input.template === "rect-v" ? 0.72 : input.template === "l-shape" ? 1.2 : 1.55;
  const w = Math.sqrt(A * ratio);
  return { x: 0, y: 0, w, h: A / w };
}

export function generateFloorPlan(input: FloorPlanInput): FloorPlan {
  let n = 0;
  const mk = (p: string) => `${p}${n++}`;
  const leaf = (type: RoomType, label?: string): Leaf => ({ kind: "leaf", id: mk("r"), room: { type, label: label ?? ROOM_LABELS[type] } });
  const chain = (dir: "v" | "h", items: { node: Node; w: number }[]): Node => {
    if (items.length === 1) return items[0].node;
    const total = items.reduce((a, it) => a + it.w, 0);
    return { kind: "split", id: mk("s"), dir, pos: items[0].w / total, a: items[0].node, b: chain(dir, items.slice(1)) };
  };

  const fp = footprintRect(input);
  const horizontal = fp.w >= fp.h;
  const L = horizontal ? fp.w : fp.h; // corridor-axis length
  const D = horizontal ? fp.h : fp.w; // depth
  const alongDir: "v" | "h" = horizontal ? "v" : "h";
  const crossDir: "v" | "h" = horizontal ? "h" : "v";

  const specs = roomProgram(input);
  const salon = specs.find((s) => s.type === "salon")!;
  const mutfak = specs.find((s) => s.type === "mutfak")!;
  const openKitchen = input.kitchen !== "closed";
  const total = specs.reduce((a, s) => a + s.weight, 0);
  const dayWeight = salon.weight + (openKitchen ? mutfak.weight : 0);

  const salonZoneL = Math.min(L * 0.52, Math.max(3.6, L * Math.min(0.52, Math.max(0.32, dayWeight / total))));
  const nightL = L - salonZoneL;
  const dt = Math.max(1.6, (D - CORR) / 2);

  // Salon zone (far end).
  const salonLeaf = leaf("salon", salon.label);
  const mutfakLeaf = leaf("mutfak", mutfak.label);
  const salonZone: Node = openKitchen
    ? { kind: "split", id: mk("s"), dir: crossDir, pos: 1 - Math.min(0.5, Math.max(0.3, mutfak.weight / (salon.weight + mutfak.weight))), a: salonLeaf, b: mutfakLeaf }
    : salonLeaf;

  // Night wing: top band | (corridor | bottom band).
  const antreLeaf = leaf("antre");
  const korLeaf = leaf("koridor");
  const corridorRow: Node = { kind: "split", id: mk("s"), dir: alongDir, pos: Math.min(0.4, ANTRE / nightL), a: antreLeaf, b: korLeaf };

  const night = specs.filter((s) => s !== salon && !(openKitchen && s === mutfak));
  const rows: { specs: Spec[]; wsum: number }[] = [{ specs: [], wsum: 0 }, { specs: [], wsum: 0 }];
  for (const s of [...night].sort((a, b) => b.weight - a.weight)) {
    const r = rows[0].wsum <= rows[1].wsum ? rows[0] : rows[1];
    r.specs.push(s);
    r.wsum += s.weight;
  }
  const topLeaves = rows[0].specs.map((s) => leaf(s.type, s.label));
  const botLeaves = rows[1].specs.map((s) => leaf(s.type, s.label));
  const topBand: Node = topLeaves.length ? chain(alongDir, rows[0].specs.map((s, i) => ({ node: topLeaves[i], w: s.weight }))) : leaf("koridor");
  const botBand: Node = botLeaves.length ? chain(alongDir, rows[1].specs.map((s, i) => ({ node: botLeaves[i], w: s.weight }))) : leaf("koridor");

  const lowerPart: Node = { kind: "split", id: mk("s"), dir: crossDir, pos: CORR / (D - dt), a: corridorRow, b: botBand };
  const nightWing: Node = { kind: "split", id: mk("s"), dir: crossDir, pos: dt / D, a: topBand, b: lowerPart };

  const root: Node = { kind: "split", id: mk("s"), dir: alongDir, pos: nightL / L, a: nightWing, b: salonZone };

  // Balconies attached to the salon's outer wall.
  const balconies: FloorPlan["balconies"] = [];
  const placed0 = new Map(leafRects(root, fp).map((p) => [p.id, p] as const));
  const salonRect = placed0.get(salonLeaf.id)!.rect;
  const balconySide = horizontal ? "right" : "bottom";
  for (let i = 0; i < input.balconies; i++) {
    const depth = 1.4;
    const rect: Rect = balconySide === "right"
      ? { x: fp.x + fp.w, y: salonRect.y + i * (salonRect.h / Math.max(1, input.balconies)), w: depth, h: salonRect.h / Math.max(1, input.balconies) - 0.1 }
      : { x: salonRect.x + i * (salonRect.w / Math.max(1, input.balconies)), y: fp.y + fp.h, w: salonRect.w / Math.max(1, input.balconies) - 0.1, h: depth };
    balconies.push({ id: mk("b"), rect, label: ROOM_LABELS.balkon, host: salonLeaf.id });
  }

  // ── Seed doors ───────────────────────────────────────────────────────────
  const placed = new Map(leafRects(root, fp).map((p) => [p.id, p] as const));
  const doors: Door[] = [];
  const circIds = [korLeaf.id, antreLeaf.id];

  // Entry door on the antre's outer wall.
  doors.push({ id: mk("d"), a: antreLeaf.id, b: "OUT", side: horizontal ? "left" : "top", offset: 0.5, width: ENTRY_W, swing: 1, kind: "entry" });

  // Every habitable room → nearest circulation.
  const habitable = [salonLeaf, ...topLeaves, ...botLeaves];
  for (const lf of habitable) {
    const rr = placed.get(lf.id)!.rect;
    let best: { id: string; len: number } | null = null;
    for (const cid of circIds) {
      const seg = sharedWall(rr, placed.get(cid)!.rect);
      if (seg && seg.len >= DOOR_W * 0.8 && (!best || seg.len > best.len)) best = { id: cid, len: seg.len };
    }
    if (best) doors.push({ id: mk("d"), a: lf.id, b: best.id, offset: 0.5, width: DOOR_W, swing: 1, kind: "interior" });
  }

  // Open kitchen ↔ salon opening.
  if (openKitchen) {
    const seg = sharedWall(placed.get(mutfakLeaf.id)!.rect, salonRect);
    if (seg) doors.push({ id: mk("d"), a: mutfakLeaf.id, b: salonLeaf.id, offset: 0.5, width: Math.min(1.7, seg.len - 0.3), swing: 1, kind: "interior" });
  }

  // Balcony doors from the host room.
  for (const bal of balconies) {
    doors.push({ id: mk("d"), a: bal.host, b: bal.id, offset: 0.5, width: 1.4, swing: 1, kind: "interior" });
  }

  return { version: 2, input, footprint: fp, root, doors, balconies };
}

export const roomAreaM2 = (r: Rect): number => r.w * r.h;
export type { PlacedLeaf };
