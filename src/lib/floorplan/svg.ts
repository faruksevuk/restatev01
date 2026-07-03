import { leafRects, doorGeom, planBounds, type FloorPlan } from "./model";
import { ZONE_FILL, ROOM_ZONE, isCirculation, type Rect } from "./types";

const PAPER = "#faf7f0";
const WALL = "#2a2720";
const INNER = "#4a453a";
const INK = "#1f1d18";
const ACCENT = "#1f4a44";
const MUTED = "#6c6557";
const CIRC = "#efeadf";

const fmtArea = (r: Rect) => `${(r.w * r.h).toFixed(1).replace(".", ",")} m²`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function renderFloorPlanSVG(plan: FloorPlan, scale = 46): string {
  const b = planBounds(plan);
  const mL = 1.4, mR = 1.4, mT = 2.6, mB = 1.8;
  const W = (b.w + mL + mR) * scale;
  const H = (b.h + mT + mB) * scale;
  const px = (x: number) => (x - b.minX + mL) * scale;
  const py = (y: number) => (y - b.minY + mT) * scale;
  const s = (v: number) => v * scale;

  const placed = leafRects(plan.root, plan.footprint).filter((p) => p.room);
  const placedMap = new Map(leafRects(plan.root, plan.footprint).map((p) => [p.id, p] as const));

  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" font-family="'Plus Jakarta Sans','Segoe UI',system-ui,sans-serif">`);
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${PAPER}"/>`);

  // Balcony floors.
  for (const bal of plan.balconies) {
    const r = bal.rect;
    parts.push(`<rect x="${px(r.x)}" y="${py(r.y)}" width="${s(r.w)}" height="${s(r.h)}" fill="#f2efe6" stroke="${INNER}" stroke-width="1.2" stroke-dasharray="3 3"/>`);
  }

  // Rooms.
  for (const p of placed) {
    const t = p.room!.type;
    const fill = isCirculation(t) ? CIRC : ZONE_FILL[ROOM_ZONE[t]];
    parts.push(`<rect x="${px(p.rect.x)}" y="${py(p.rect.y)}" width="${s(p.rect.w)}" height="${s(p.rect.h)}" fill="${fill}" stroke="${INNER}" stroke-width="1.6"/>`);
  }

  // Thick footprint outline.
  const fp = plan.footprint;
  parts.push(`<rect x="${px(fp.x)}" y="${py(fp.y)}" width="${s(fp.w)}" height="${s(fp.h)}" fill="none" stroke="${WALL}" stroke-width="4.5"/>`);

  // Windows on exterior room walls that are active facades.
  const near = (a: number, c: number) => Math.abs(a - c) < 0.06;
  const facades = plan.input.facades.length ? plan.input.facades : (["top", "right", "bottom", "left"] as const).filter(() => true);
  const win = (x1: number, y1: number, x2: number, y2: number) => {
    parts.push(`<line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" stroke="${PAPER}" stroke-width="5"/>`);
    parts.push(`<line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" stroke="${ACCENT}" stroke-width="1.4"/>`);
  };
  for (const p of placed) {
    const t = p.room!.type;
    if (isCirculation(t) || t === "wc") continue;
    const r = p.rect;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const half = (len: number) => Math.min(1.3, len * 0.5) / 2;
    if (facades.includes("left") && near(r.x, fp.x)) { const hh = half(r.h); win(r.x, cy - hh, r.x, cy + hh); }
    if (facades.includes("right") && near(r.x + r.w, fp.x + fp.w)) { const hh = half(r.h); win(r.x + r.w, cy - hh, r.x + r.w, cy + hh); }
    if (facades.includes("top") && near(r.y, fp.y)) { const hw = half(r.w); win(cx - hw, r.y, cx + hw, r.y); }
    if (facades.includes("bottom") && near(r.y + r.h, fp.y + fp.h)) { const hw = half(r.w); win(cx - hw, r.y + r.h, cx + hw, r.y + r.h); }
  }

  // Doors.
  for (const d of plan.doors) {
    const g = doorGeom(d, placedMap, plan.balconies);
    if (!g) continue;
    const w = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
    const entry = g.kind === "entry";
    parts.push(`<line x1="${px(g.x1)}" y1="${py(g.y1)}" x2="${px(g.x2)}" y2="${py(g.y2)}" stroke="${PAPER}" stroke-width="${entry ? 7 : 6}"/>`);
    const tipX = g.x1 + g.nx * w, tipY = g.y1 + g.ny * w;
    const sweep = g.nx * (g.y2 - g.y1) - g.ny * (g.x2 - g.x1) > 0 ? 1 : 0;
    const col = entry ? ACCENT : MUTED;
    parts.push(`<line x1="${px(g.x1)}" y1="${py(g.y1)}" x2="${px(tipX)}" y2="${py(tipY)}" stroke="${col}" stroke-width="${entry ? 2 : 1.3}"/>`);
    parts.push(`<path d="M ${px(tipX)} ${py(tipY)} A ${s(w)} ${s(w)} 0 0 ${sweep} ${px(g.x2)} ${py(g.y2)}" fill="none" stroke="${col}" stroke-width="1" stroke-opacity="0.55"/>`);
  }

  // Labels.
  const drawLabel = (r: Rect, label: string) => {
    const cx = px(r.x + r.w / 2), cy = py(r.y + r.h / 2);
    const big = r.w * scale > 62 && r.h * scale > 42;
    if (big) {
      parts.push(`<text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="12" font-weight="600" fill="${INK}">${esc(label)}</text>`);
      parts.push(`<text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="10.5" fill="${MUTED}">${fmtArea(r)}</text>`);
    } else {
      parts.push(`<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="9.5" fill="${MUTED}">${fmtArea(r)}</text>`);
    }
  };
  for (const p of placed) drawLabel(p.rect, p.room!.label);
  for (const bal of plan.balconies) drawLabel(bal.rect, bal.label);

  // Title.
  parts.push(`<text x="${px(fp.x)}" y="${(mT - 1.1) * scale}" font-size="17" font-weight="700" fill="${INK}">${esc(plan.input.roomType)} · ${plan.input.netM2} m² (net)</text>`);

  // North arrow.
  const rot = { N: 0, E: 90, S: 180, W: 270 }[plan.input.orientation] ?? 0;
  parts.push(`<g transform="translate(${(W - mR * scale * 0.7).toFixed(1)} ${(mT * scale * 0.55).toFixed(1)}) rotate(${rot})"><circle r="16" fill="none" stroke="${MUTED}" stroke-width="1"/><path d="M0 -13 L4 4 L0 0 L-4 4 Z" fill="${ACCENT}"/><text x="0" y="-18" text-anchor="middle" font-size="9" font-weight="700" fill="${INK}">K</text></g>`);

  // Scale bar.
  const sbY = H - mB * scale * 0.5, sbX = px(fp.x);
  parts.push(`<line x1="${sbX}" y1="${sbY}" x2="${sbX + scale}" y2="${sbY}" stroke="${INK}" stroke-width="2"/><line x1="${sbX}" y1="${sbY - 4}" x2="${sbX}" y2="${sbY + 4}" stroke="${INK}" stroke-width="2"/><line x1="${sbX + scale}" y1="${sbY - 4}" x2="${sbX + scale}" y2="${sbY + 4}" stroke="${INK}" stroke-width="2"/><text x="${sbX + scale + 8}" y="${sbY + 4}" font-size="10" fill="${MUTED}">1 m</text>`);

  parts.push("</svg>");
  return parts.join("");
}
