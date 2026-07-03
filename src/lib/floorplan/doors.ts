import { isCirculation, type Door, type FloorPlan, type Rect } from "./types";

const EPS = 0.08;
const DOOR_W = 0.9;
const ENTRY_W = 1.05;

type Seg = { x1: number; y1: number; x2: number; y2: number; len: number; vertical: boolean };

const overlap = (a0: number, a1: number, b0: number, b1: number) =>
  Math.min(a1, b1) - Math.max(a0, b0);

// The wall two rectangles share, if they are edge-adjacent with real overlap.
function sharedWall(a: Rect, b: Rect): Seg | null {
  const ax2 = a.x + a.w;
  const ay2 = a.y + a.h;
  const bx2 = b.x + b.w;
  const by2 = b.y + b.h;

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

function centerOpening(seg: Seg, width: number, kind: Door["kind"], room: Rect): Door {
  const wUse = Math.max(0.5, Math.min(width, seg.len - 0.12));
  const rcx = room.x + room.w / 2;
  const rcy = room.y + room.h / 2;
  if (seg.vertical) {
    const cy = (seg.y1 + seg.y2) / 2;
    const nx = Math.sign(rcx - seg.x1) || 1;
    return { x1: seg.x1, y1: cy - wUse / 2, x2: seg.x1, y2: cy + wUse / 2, nx, ny: 0, kind };
  }
  const cx = (seg.x1 + seg.x2) / 2;
  const ny = Math.sign(rcy - seg.y1) || 1;
  return { x1: cx - wUse / 2, y1: seg.y1, x2: cx + wUse / 2, y2: seg.y1, nx: 0, ny, kind };
}

/**
 * Doors derived from the current room geometry — recomputed on every render so
 * they follow the rooms as the agent edits. Every habitable room gets a door to
 * the circulation it touches; the antre gets one exterior entry door.
 */
export function deriveDoors(plan: FloorPlan): Door[] {
  const doors: Door[] = [];
  const circ = plan.rooms.filter((r) => isCirculation(r.type));

  for (const r of plan.rooms) {
    if (isCirculation(r.type) || r.type === "balkon") continue;
    let best: Seg | null = null;
    for (const c of circ) {
      const seg = sharedWall(r, c);
      if (seg && seg.len >= DOOR_W * 0.85 && (!best || seg.len > best.len)) best = seg;
    }
    if (best) doors.push(centerOpening(best, DOOR_W, "interior", r));
  }

  // Opening between the salon and an open/american kitchen (no full wall).
  if (plan.input.kitchen !== "closed") {
    const salon = plan.rooms.find((r) => r.type === "salon");
    const mutfak = plan.rooms.find((r) => r.type === "mutfak");
    if (salon && mutfak) {
      const seg = sharedWall(salon, mutfak);
      if (seg) doors.push(centerOpening(seg, Math.min(1.6, seg.len - 0.2), "interior", mutfak));
    }
  }

  // Entry door on an antre wall that sits on the footprint boundary.
  const antre = plan.rooms.find((r) => r.type === "antre");
  if (antre) {
    const fp = plan.footprint;
    const ax2 = antre.x + antre.w;
    const ay2 = antre.y + antre.h;
    const candidates: Seg[] = [];
    if (Math.abs(antre.x - fp.x) < EPS)
      candidates.push({ x1: antre.x, y1: antre.y, x2: antre.x, y2: ay2, len: antre.h, vertical: true });
    if (Math.abs(ax2 - (fp.x + fp.w)) < EPS)
      candidates.push({ x1: ax2, y1: antre.y, x2: ax2, y2: ay2, len: antre.h, vertical: true });
    if (Math.abs(antre.y - fp.y) < EPS)
      candidates.push({ x1: antre.x, y1: antre.y, x2: ax2, y2: antre.y, len: antre.w, vertical: false });
    if (Math.abs(ay2 - (fp.y + fp.h)) < EPS)
      candidates.push({ x1: antre.x, y1: ay2, x2: ax2, y2: ay2, len: antre.w, vertical: false });
    if (candidates.length) doors.push(centerOpening(candidates[0], ENTRY_W, "entry", antre));
  }

  return doors;
}
