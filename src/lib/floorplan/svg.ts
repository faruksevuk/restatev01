import { ZONE_FILL, ROOM_ZONE, isCirculation, type FloorPlan, type Rect } from "./types";
import { deriveDoors } from "./doors";

const PAPER = "#faf7f0";
const CIRC = "#efeadf"; // circulation (antre + corridor)
const WALL = "#2a2720";
const INNER = "#4a453a";
const INK = "#1f1d18";
const ACCENT = "#1f4a44";
const MUTED = "#6c6557";

const fmtArea = (r: Rect) => `${(r.w * r.h).toFixed(1).replace(".", ",")} m²`;
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function bounds(plan: FloorPlan) {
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

/** Render a floor plan to a self-contained schematic SVG string. */
export function renderFloorPlanSVG(plan: FloorPlan, scale = 46): string {
  const b = bounds(plan);
  const mL = 1.4;
  const mR = 1.4;
  const mT = 2.6; // room for the title
  const mB = 1.8; // room for the scale bar
  const W = (b.w + mL + mR) * scale;
  const H = (b.h + mT + mB) * scale;
  // world → svg pixel
  const px = (x: number) => (x - b.minX + mL) * scale;
  const py = (y: number) => (y - b.minY + mT) * scale;
  const s = (v: number) => v * scale;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(
      0,
    )}" font-family="'Plus Jakarta Sans','Segoe UI',system-ui,sans-serif">`,
  );
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${PAPER}"/>`);

  // Region silhouettes (paper) so the footprint reads as one mass.
  for (const rg of plan.regions) {
    parts.push(
      `<rect x="${px(rg.x)}" y="${py(rg.y)}" width="${s(rg.w)}" height="${s(rg.h)}" fill="${PAPER}"/>`,
    );
  }

  // Balcony floors (railing look) behind rooms.
  for (const r of plan.rooms.filter((r) => r.type === "balkon")) {
    parts.push(
      `<rect x="${px(r.x)}" y="${py(r.y)}" width="${s(r.w)}" height="${s(r.h)}" fill="#f2efe6" stroke="${INNER}" stroke-width="1.2" stroke-dasharray="3 3"/>`,
    );
  }

  // Rooms: zone-tinted fill (circulation gets its own neutral) + interior walls.
  for (const r of plan.rooms.filter((r) => r.type !== "balkon")) {
    const fill = isCirculation(r.type) ? CIRC : ZONE_FILL[ROOM_ZONE[r.type]];
    parts.push(
      `<rect x="${px(r.x)}" y="${py(r.y)}" width="${s(r.w)}" height="${s(r.h)}" fill="${fill}" stroke="${INNER}" stroke-width="1.6"/>`,
    );
  }

  // Thick exterior wall around each region.
  for (const rg of plan.regions) {
    parts.push(
      `<rect x="${px(rg.x)}" y="${py(rg.y)}" width="${s(rg.w)}" height="${s(rg.h)}" fill="none" stroke="${WALL}" stroke-width="4.5"/>`,
    );
  }

  // Windows on exterior walls (footprint bounding edges that are active facades).
  const fp = plan.footprint;
  const near = (a: number, c: number) => Math.abs(a - c) < 0.06;
  const win = (x1: number, y1: number, x2: number, y2: number) => {
    // paper gap + two glass lines
    parts.push(
      `<line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" stroke="${PAPER}" stroke-width="5"/>`,
    );
    parts.push(
      `<line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" stroke="${ACCENT}" stroke-width="1.4"/>`,
    );
  };
  for (const r of plan.rooms) {
    if (r.type === "balkon" || r.type === "wc") continue;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const half = (len: number) => Math.min(1.3, len * 0.45) / 2;
    if (plan.exteriorEdges.includes("left") && near(r.x, fp.x)) {
      const hh = half(r.h);
      win(r.x, cy - hh, r.x, cy + hh);
    }
    if (plan.exteriorEdges.includes("right") && near(r.x + r.w, fp.x + fp.w)) {
      const hh = half(r.h);
      win(r.x + r.w, cy - hh, r.x + r.w, cy + hh);
    }
    if (plan.exteriorEdges.includes("top") && near(r.y, fp.y)) {
      const hw = half(r.w);
      win(cx - hw, r.y, cx + hw, r.y);
    }
    if (plan.exteriorEdges.includes("bottom") && near(r.y + r.h, fp.y + fp.h)) {
      const hw = half(r.w);
      win(cx - hw, r.y + r.h, cx + hw, r.y + r.h);
    }
  }

  // Doors (derived from adjacency): cut the opening + draw the leaf & swing arc.
  for (const d of deriveDoors(plan)) {
    const w = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
    const entry = d.kind === "entry";
    parts.push(
      `<line x1="${px(d.x1)}" y1="${py(d.y1)}" x2="${px(d.x2)}" y2="${py(d.y2)}" stroke="${PAPER}" stroke-width="${entry ? 7 : 6}"/>`,
    );
    const tipX = d.x1 + d.nx * w;
    const tipY = d.y1 + d.ny * w;
    const sweep = d.nx * (d.y2 - d.y1) - d.ny * (d.x2 - d.x1) > 0 ? 1 : 0;
    const col = entry ? ACCENT : MUTED;
    parts.push(
      `<line x1="${px(d.x1)}" y1="${py(d.y1)}" x2="${px(tipX)}" y2="${py(tipY)}" stroke="${col}" stroke-width="${entry ? 2 : 1.3}"/>`,
    );
    parts.push(
      `<path d="M ${px(tipX)} ${py(tipY)} A ${s(w)} ${s(w)} 0 0 ${sweep} ${px(d.x2)} ${py(d.y2)}" fill="none" stroke="${col}" stroke-width="1" stroke-opacity="0.55"/>`,
    );
  }

  // Room labels: name + area (name hidden when the room is tiny).
  for (const r of plan.rooms) {
    const cx = px(r.x + r.w / 2);
    const cy = py(r.y + r.h / 2);
    const big = r.w * scale > 62 && r.h * scale > 42;
    if (big) {
      parts.push(
        `<text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="12" font-weight="600" fill="${INK}">${esc(r.label)}</text>`,
      );
      parts.push(
        `<text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="10.5" fill="${MUTED}">${fmtArea(r)}</text>`,
      );
    } else {
      parts.push(
        `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="9.5" fill="${MUTED}">${fmtArea(r)}</text>`,
      );
    }
  }

  // Title.
  const title = `${esc(plan.input.roomType)} · ${plan.input.netM2} m² (net)`;
  parts.push(
    `<text x="${px(fp.x)}" y="${(mT - 1.1) * scale}" font-size="17" font-weight="700" fill="${INK}">${title}</text>`,
  );

  // North arrow (top-right); orientation = which screen direction is North.
  const rot = { N: 0, E: 90, S: 180, W: 270 }[plan.input.orientation] ?? 0;
  const nx = W - mR * scale * 0.7;
  const ny = mT * scale * 0.55;
  parts.push(
    `<g transform="translate(${nx.toFixed(1)} ${ny.toFixed(1)}) rotate(${rot})">` +
      `<circle r="16" fill="none" stroke="${MUTED}" stroke-width="1"/>` +
      `<path d="M0 -13 L4 4 L0 0 L-4 4 Z" fill="${ACCENT}"/>` +
      `<text x="0" y="-18" text-anchor="middle" font-size="9" font-weight="700" fill="${INK}">K</text>` +
      `</g>`,
  );

  // Scale bar (1 metre).
  const sbY = H - mB * scale * 0.5;
  const sbX = px(fp.x);
  parts.push(
    `<line x1="${sbX}" y1="${sbY}" x2="${sbX + scale}" y2="${sbY}" stroke="${INK}" stroke-width="2"/>` +
      `<line x1="${sbX}" y1="${sbY - 4}" x2="${sbX}" y2="${sbY + 4}" stroke="${INK}" stroke-width="2"/>` +
      `<line x1="${sbX + scale}" y1="${sbY - 4}" x2="${sbX + scale}" y2="${sbY + 4}" stroke="${INK}" stroke-width="2"/>` +
      `<text x="${sbX + scale + 8}" y="${sbY + 4}" font-size="10" fill="${MUTED}">1 m</text>`,
  );

  parts.push("</svg>");
  return parts.join("");
}
