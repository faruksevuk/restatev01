import type { Rect, RoomType } from "./types";

// ── Shared-wall floor-plan model ─────────────────────────────────────────────
// The plan is a binary space partition (BSP) of the footprint: every internal
// node is a wall that splits its rectangle in two, every leaf is a room (or a
// void, for an L-shape corner). Because rooms are defined by shared split lines,
// they always tile the footprint with no gaps or overlaps, and dragging a wall
// resizes both neighbours at once. Doors live on walls as editable objects.

export type LeafRoom = { type: RoomType; label: string };

export type Leaf = {
  kind: "leaf";
  id: string;
  room: LeafRoom | null; // null = void (outside the L-shape)
};

export type Split = {
  kind: "split";
  id: string;
  dir: "v" | "h"; // v = vertical wall (splits left|right), h = horizontal (top|bottom)
  pos: number; // 0..1 fraction of the parent rect along the split axis
  a: Node;
  b: Node;
};

export type Node = Leaf | Split;

export type Side = "top" | "right" | "bottom" | "left";

export type Door = {
  id: string;
  a: string; // leaf id
  b: string | "OUT"; // other leaf id, or exterior
  side?: Side; // for exterior doors: which wall of `a`
  offset: number; // 0..1 position along the shared wall
  width: number; // metres
  swing: 1 | -1; // which side the leaf swings toward
  kind: "entry" | "interior";
};

export type FloorPlan = {
  version: 2;
  input: import("./types").FloorPlanInput;
  footprint: Rect;
  root: Node;
  doors: Door[];
  balconies: { id: string; rect: Rect; label: string; host: string }[]; // host = leaf id it attaches to
};

export type PlacedLeaf = { id: string; room: LeafRoom | null; rect: Rect };

// Compute every leaf's rectangle by walking the tree.
export function leafRects(node: Node, rect: Rect, out: PlacedLeaf[] = []): PlacedLeaf[] {
  if (node.kind === "leaf") {
    out.push({ id: node.id, room: node.room, rect });
    return out;
  }
  if (node.dir === "v") {
    const wA = rect.w * node.pos;
    leafRects(node.a, { x: rect.x, y: rect.y, w: wA, h: rect.h }, out);
    leafRects(node.b, { x: rect.x + wA, y: rect.y, w: rect.w - wA, h: rect.h }, out);
  } else {
    const hA = rect.h * node.pos;
    leafRects(node.a, { x: rect.x, y: rect.y, w: rect.w, h: hA }, out);
    leafRects(node.b, { x: rect.x, y: rect.y + hA, w: rect.w, h: rect.h - hA }, out);
  }
  return out;
}

export function findLeaf(node: Node, id: string): Leaf | null {
  if (node.kind === "leaf") return node.id === id ? node : null;
  return findLeaf(node.a, id) ?? findLeaf(node.b, id);
}

// The split whose child (a or b) is the leaf `id` — used to move/merge walls.
export function parentOf(node: Node, id: string): Split | null {
  if (node.kind === "leaf") return null;
  if ((node.a.kind === "leaf" && node.a.id === id) || (node.b.kind === "leaf" && node.b.id === id)) return node;
  return parentOf(node.a, id) ?? parentOf(node.b, id);
}

const EPS = 0.06;
const overlap = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0);

export type WallSeg = { x1: number; y1: number; x2: number; y2: number; len: number; vertical: boolean };

// The wall shared by two rectangles, if they are edge-adjacent.
export function sharedWall(a: Rect, b: Rect): WallSeg | null {
  const ax2 = a.x + a.w, ay2 = a.y + a.h, bx2 = b.x + b.w, by2 = b.y + b.h;
  if (Math.abs(ax2 - b.x) < EPS || Math.abs(bx2 - a.x) < EPS) {
    const ov = overlap(a.y, ay2, b.y, by2);
    if (ov > EPS) {
      const x = Math.abs(ax2 - b.x) < EPS ? ax2 : a.x;
      return { x1: x, y1: Math.max(a.y, b.y), x2: x, y2: Math.min(ay2, by2), len: ov, vertical: true };
    }
  }
  if (Math.abs(ay2 - b.y) < EPS || Math.abs(by2 - a.y) < EPS) {
    const ov = overlap(a.x, ax2, b.x, bx2);
    if (ov > EPS) {
      const y = Math.abs(ay2 - b.y) < EPS ? ay2 : a.y;
      return { x1: Math.max(a.x, b.x), y1: y, x2: Math.min(ax2, bx2), y2: y, len: ov, vertical: false };
    }
  }
  return null;
}

export function sideWall(rect: Rect, side: Side): WallSeg {
  const x2 = rect.x + rect.w, y2 = rect.y + rect.h;
  switch (side) {
    case "left": return { x1: rect.x, y1: rect.y, x2: rect.x, y2, len: rect.h, vertical: true };
    case "right": return { x1: x2, y1: rect.y, x2, y2, len: rect.h, vertical: true };
    case "top": return { x1: rect.x, y1: rect.y, x2, y2: rect.y, len: rect.w, vertical: false };
    default: return { x1: rect.x, y1: y2, x2, y2, len: rect.w, vertical: false };
  }
}

// Resolve a door to its drawable geometry (opening segment + swing tip).
export type DoorGeom = { x1: number; y1: number; x2: number; y2: number; nx: number; ny: number; kind: Door["kind"] };

export function doorGeom(door: Door, placed: Map<string, PlacedLeaf>, balc: FloorPlan["balconies"]): DoorGeom | null {
  const a = placed.get(door.a);
  const aRect = a?.rect ?? balc.find((x) => x.id === door.a)?.rect;
  if (!aRect) return null;

  let seg: WallSeg | null;
  let inwardRect = aRect;
  if (door.b === "OUT") {
    seg = sideWall(aRect, door.side ?? "bottom");
  } else {
    const bRect = placed.get(door.b)?.rect ?? balc.find((x) => x.id === door.b)?.rect;
    if (!bRect) return null;
    seg = sharedWall(aRect, bRect);
    inwardRect = door.swing === 1 ? aRect : bRect;
  }
  if (!seg || seg.len < 0.5) return null;

  const wUse = Math.max(0.5, Math.min(door.width, seg.len - 0.12));
  const t = Math.max(wUse / 2 / seg.len, Math.min(1 - wUse / 2 / seg.len, door.offset));
  const rcx = inwardRect.x + inwardRect.w / 2;
  const rcy = inwardRect.y + inwardRect.h / 2;

  if (seg.vertical) {
    const cy = seg.y1 + (seg.y2 - seg.y1) * t;
    const nx = door.b === "OUT" ? (door.side === "left" ? 1 : -1) : Math.sign(rcx - seg.x1) || 1;
    return { x1: seg.x1, y1: cy - wUse / 2, x2: seg.x1, y2: cy + wUse / 2, nx, ny: 0, kind: door.kind };
  }
  const cx = seg.x1 + (seg.x2 - seg.x1) * t;
  const ny = door.b === "OUT" ? (door.side === "top" ? 1 : -1) : Math.sign(rcy - seg.y1) || 1;
  return { x1: cx - wUse / 2, y1: seg.y1, x2: cx + wUse / 2, y2: seg.y1, nx: 0, ny, kind: door.kind };
}

export function planBounds(plan: FloorPlan) {
  let minX = plan.footprint.x, minY = plan.footprint.y;
  let maxX = plan.footprint.x + plan.footprint.w, maxY = plan.footprint.y + plan.footprint.h;
  for (const b of plan.balconies) {
    minX = Math.min(minX, b.rect.x); minY = Math.min(minY, b.rect.y);
    maxX = Math.max(maxX, b.rect.x + b.rect.w); maxY = Math.max(maxY, b.rect.y + b.rect.h);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}
