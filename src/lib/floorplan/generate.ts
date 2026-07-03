import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";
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

type RoomSpec = { type: RoomType; label: string; weight: number; zone: Zone };

// Parse "3+1" → { bedrooms: 3, salons: 1 }.
function parseRoomType(rt: string): { bedrooms: number; salons: number } {
  const m = rt.match(/(\d+)\s*\+\s*(\d+)/);
  if (!m) return { bedrooms: 2, salons: 1 };
  return { bedrooms: Math.max(0, +m[1]), salons: Math.max(1, +m[2]) };
}

// Turn the wizard inputs into an ordered list of rooms with relative weights
// (area is decided later by the treemap filling each region).
function roomProgram(input: FloorPlanInput): RoomSpec[] {
  const { bedrooms, salons } = parseRoomType(input.roomType);
  const specs: RoomSpec[] = [];
  const add = (type: RoomType, weight: number) =>
    specs.push({ type, label: ROOM_LABELS[type], weight, zone: ROOM_ZONE[type] });

  for (let i = 0; i < salons; i++) add("salon", 1.9);

  // Kitchen: open/american kitchens are smaller and sit in the social zone.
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

  add("antre", 0.55);
  if (specs.length > 7) add("koridor", 0.55);

  return specs;
}

// Lay a group of rooms into a rectangular region with a squarified treemap.
function layoutRegion(region: Rect, group: RoomSpec[]): Room[] {
  if (group.length === 0) return [];
  type Node = { children?: Node[]; spec?: RoomSpec };
  const root = hierarchy<Node>({ children: group.map((spec) => ({ spec })) })
    .sum((d) => (d.spec ? d.spec.weight : 0))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

  const layout = treemap<Node>()
    .tile(treemapSquarify)
    .size([region.w, region.h])
    .paddingInner(0)
    .round(false);
  const laidOut = layout(root);

  return laidOut.leaves().map((leaf) => {
    const spec = leaf.data.spec as RoomSpec;
    return {
      id: "",
      type: spec.type,
      label: spec.label,
      x: region.x + leaf.x0,
      y: region.y + leaf.y0,
      w: leaf.x1 - leaf.x0,
      h: leaf.y1 - leaf.y0,
    };
  });
}

export function generateFloorPlan(input: FloorPlanInput): FloorPlan {
  const fp = buildFootprint(input.template, input.netM2);
  const specs = roomProgram(input);

  let rooms: Room[] = [];
  if (fp.regions.length <= 1) {
    rooms = layoutRegion(fp.regions[0], specs);
  } else {
    // L-shape: private cluster → arm region, everything else → body region.
    const arm = fp.regions[fp.privateRegion];
    const body = fp.regions[fp.privateRegion === 0 ? 1 : 0];
    const priv = specs.filter((s) => s.zone === "private");
    const rest = specs.filter((s) => s.zone !== "private");
    // Guard: never leave a region empty.
    const armGroup = priv.length ? priv : rest.splice(0, 1);
    rooms = [...layoutRegion(arm, armGroup), ...layoutRegion(body, rest)];
  }

  // Balconies: attached rectangles just outside the footprint's bottom edge.
  if (input.balconies > 0) {
    const fpr = fp.footprint;
    const depth = 1.4;
    const gap = 0.15;
    const each = Math.min(3.2, (fpr.w - gap * (input.balconies + 1)) / input.balconies);
    for (let i = 0; i < input.balconies; i++) {
      rooms.push({
        id: "",
        type: "balkon",
        label: ROOM_LABELS.balkon,
        x: fpr.x + gap + i * (each + gap),
        y: fpr.y + fpr.h,
        w: each,
        h: depth,
      });
    }
  }

  // Stable, unique ids by index.
  rooms.forEach((r, i) => {
    r.id = `room-${i}`;
  });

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
