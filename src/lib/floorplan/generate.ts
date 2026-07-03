import { buildFootprint } from "./templates";
import {
  ROOM_LABELS,
  ROOM_ZONE,
  type FloorPlan,
  type FloorPlanInput,
  type Rect,
  type Room,
  type RoomType,
  type Zone,
} from "./types";

const CORR = 1.35; // corridor / antre depth (m)
const ANTRE = 1.6; // entry vestibule length (m)

type Spec = { type: RoomType; label: string; weight: number; zone: Zone };
type Placed = Omit<Room, "id">;

function parseRoomType(rt: string): { bedrooms: number; salons: number } {
  const m = rt.match(/(\d+)\s*\+\s*(\d+)/);
  if (!m) return { bedrooms: 2, salons: 1 };
  return { bedrooms: Math.max(0, +m[1]), salons: Math.max(1, +m[2]) };
}

// Program = the habitable rooms. Circulation (antre + koridor) is created by the
// layout, not listed here — that's what guarantees every plan has a corridor.
function roomProgram(input: FloorPlanInput): Spec[] {
  const { bedrooms, salons } = parseRoomType(input.roomType);
  const specs: Spec[] = [];
  const add = (type: RoomType, weight: number) =>
    specs.push({ type, label: ROOM_LABELS[type], weight, zone: ROOM_ZONE[type] });

  for (let i = 0; i < salons; i++) add("salon", 1.9);

  const openKitchen = input.kitchen !== "closed";
  specs.push({
    type: "mutfak",
    label: ROOM_LABELS.mutfak,
    weight: openKitchen ? 0.7 : 1.0,
    zone: openKitchen ? "social" : "service",
  });

  for (let i = 0; i < bedrooms; i++) {
    if (i === 0 && bedrooms >= 1) add("ebeveyn", 1.35);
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

// Lay rooms in a landscape rectangle (w ≥ h): salon (+ open kitchen) fills the
// far end; an entry antre + double-loaded corridor runs from the near end with
// the remaining rooms in the top and bottom bands (every room touches both an
// exterior wall and the corridor).
function layoutLandscape(w: number, h: number, specs: Spec[], input: FloorPlanInput): Placed[] {
  const out: Placed[] = [];
  const push = (type: RoomType, x: number, y: number, ww: number, hh: number, label?: string) =>
    out.push({ type, label: label ?? ROOM_LABELS[type], x, y, w: ww, h: hh });

  const total = specs.reduce((a, s) => a + s.weight, 0) || 1;
  const salon = specs.find((s) => s.type === "salon");
  const mutfak = specs.find((s) => s.type === "mutfak");
  const openKitchen = input.kitchen !== "closed";

  const dayWeight = (salon?.weight ?? 0) + (openKitchen && mutfak ? mutfak.weight : 0);
  const salonZoneW = Math.min(w * 0.52, Math.max(3.4, w * Math.min(0.5, Math.max(0.3, dayWeight / total))));
  const nightX1 = Math.max(2.4, w - salonZoneW);

  const dt = Math.max(1.5, (h - CORR) / 2); // band depth
  const corrY = dt;
  const bandBottomY = dt + CORR;
  const bandBottomH = Math.max(1.2, h - bandBottomY);

  // Salon zone (far end), with an open kitchen occupying its near-bottom corner.
  if (openKitchen && mutfak) {
    const kH = Math.min(h * 0.5, Math.max(2.4, h * 0.42));
    push("salon", nightX1, 0, salonZoneW, h - kH, salon?.label);
    push("mutfak", nightX1, h - kH, salonZoneW, kH, mutfak.label);
  } else {
    push("salon", nightX1, 0, salonZoneW, h, salon?.label);
  }

  // Entry antre + corridor spine.
  push("antre", 0, corrY, ANTRE, CORR);
  const corridorW = Math.max(0.2, nightX1 - ANTRE);
  push("koridor", ANTRE, corrY, corridorW, CORR);

  // Night rooms → top & bottom bands, balanced by weight.
  const night = specs.filter((s) => s.type !== "salon" && !(openKitchen && s.type === "mutfak"));
  const rows = [
    { specs: [] as Spec[], wsum: 0, y: 0, h: dt },
    { specs: [] as Spec[], wsum: 0, y: bandBottomY, h: bandBottomH },
  ];
  for (const s of [...night].sort((a, b) => b.weight - a.weight)) {
    const row = rows[0].wsum <= rows[1].wsum ? rows[0] : rows[1];
    row.specs.push(s);
    row.wsum += s.weight;
  }
  for (const row of rows) {
    if (!row.specs.length) continue;
    let x = 0;
    row.specs.forEach((s, i) => {
      const ww = i === row.specs.length - 1 ? nightX1 - x : (s.weight / row.wsum) * nightX1;
      push(s.type, x, row.y, ww, row.h, s.label);
      x += ww;
    });
  }
  return out;
}

// Transpose to portrait when the rectangle is taller than wide.
function layoutRect(rect: Rect, specs: Spec[], input: FloorPlanInput): Placed[] {
  const landscape = rect.w >= rect.h;
  const w = landscape ? rect.w : rect.h;
  const h = landscape ? rect.h : rect.w;
  const local = layoutLandscape(w, h, specs, input);
  return local.map((r) =>
    landscape
      ? { ...r, x: rect.x + r.x, y: rect.y + r.y }
      : { ...r, x: rect.x + r.y, y: rect.y + r.x, w: r.h, h: r.w },
  );
}

// L-shape arm: bedrooms tiled to fill the arm; a short corridor along the edge
// shared with the body keeps them on the circulation network.
function layoutArm(arm: Rect, specs: Spec[]): Placed[] {
  const out: Placed[] = [];
  if (!specs.length) return out;
  const along = arm.w >= arm.h; // tile bedrooms along the longer side
  const corr = Math.min(1.2, (along ? arm.h : arm.w) * 0.25);
  // corridor strip along the bottom (body-facing) edge
  out.push({ type: "koridor", label: ROOM_LABELS.koridor, x: arm.x, y: arm.y + arm.h - corr, w: arm.w, h: corr });
  const roomsArea = { x: arm.x, y: arm.y, w: arm.w, h: arm.h - corr };
  const total = specs.reduce((a, s) => a + s.weight, 0) || 1;
  let cursor = along ? roomsArea.x : roomsArea.y;
  specs.forEach((s, i) => {
    const frac = s.weight / total;
    if (along) {
      const ww = i === specs.length - 1 ? roomsArea.x + roomsArea.w - cursor : frac * roomsArea.w;
      out.push({ type: s.type, label: s.label, x: cursor, y: roomsArea.y, w: ww, h: roomsArea.h });
      cursor += ww;
    } else {
      const hh = i === specs.length - 1 ? roomsArea.y + roomsArea.h - cursor : frac * roomsArea.h;
      out.push({ type: s.type, label: s.label, x: roomsArea.x, y: cursor, w: roomsArea.w, h: hh });
      cursor += hh;
    }
  });
  return out;
}

export function generateFloorPlan(input: FloorPlanInput): FloorPlan {
  const fp = buildFootprint(input.template, input.netM2);
  const specs = roomProgram(input);

  let placed: Placed[];
  if (fp.regions.length <= 1) {
    placed = layoutRect(fp.regions[0], specs, input);
  } else {
    const arm = fp.regions[fp.privateRegion];
    const body = fp.regions[fp.privateRegion === 0 ? 1 : 0];
    const privateSpecs = specs.filter((s) => s.zone === "private");
    const bodySpecs = specs.filter((s) => s.zone !== "private");
    placed = [...layoutRect(body, bodySpecs, input), ...layoutArm(arm, privateSpecs.length ? privateSpecs : bodySpecs.slice(0, 1))];
  }

  // Balconies: attached outside the footprint's bottom edge.
  if (input.balconies > 0) {
    const fpr = fp.footprint;
    const depth = 1.4;
    const gap = 0.15;
    const each = Math.min(3.2, (fpr.w - gap * (input.balconies + 1)) / input.balconies);
    for (let i = 0; i < input.balconies; i++) {
      placed.push({
        type: "balkon",
        label: ROOM_LABELS.balkon,
        x: fpr.x + gap + i * (each + gap),
        y: fpr.y + fpr.h,
        w: each,
        h: depth,
      });
    }
  }

  const rooms: Room[] = placed.map((r, i) => ({ ...r, id: `room-${i}` }));

  return {
    version: 1,
    input,
    footprint: fp.footprint,
    regions: fp.regions,
    exteriorEdges: input.facades.length ? input.facades : fp.defaultFacades,
    rooms,
  };
}

export const roomAreaM2 = (r: Rect): number => r.w * r.h;

export function planBounds(plan: FloorPlan) {
  let minX = plan.footprint.x;
  let minY = plan.footprint.y;
  let maxX = plan.footprint.x + plan.footprint.w;
  let maxY = plan.footprint.y + plan.footprint.h;
  for (const r of plan.rooms) {
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}
