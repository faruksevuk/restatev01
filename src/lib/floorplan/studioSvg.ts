import {
  boundsOf,
  fillForType,
  largestPart,
  nameOf,
  roomArea,
  sharedWall,
  fmtM,
  type FurnObj,
  type DoorObj,
  type StudioPlan,
  type WindowObj,
} from "./studio";

// DOM-free renderer: object model → schematic SVG string. Used server-side to
// export the plan (saved to storage as the listing's floorplan_url) and reused
// by the public listing page. Same Atelier palette as svg.ts (the BSP export).

const PAPER = "#faf7f0";
const WALL = "#2a2720";
const INNER = "#4a453a";
const INK = "#1f1d18";
const ACCENT = "#1f4a44";
const MUTED = "#6c6557";
const FURN = "#a89d86";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function renderStudioSVG(plan: StudioPlan, scale = 40): string {
  const objs = plan.objs;
  const b = boundsOf(objs);
  const mL = 1.3, mR = 1.3, mT = 2.4, mB = 1.7;
  const W = (b.w + mL + mR) * scale;
  const H = (b.h + mT + mB) * scale;
  const px = (x: number) => (x - b.x + mL) * scale;
  const py = (y: number) => (y - b.y + mT) * scale;
  const s = (v: number) => v * scale;

  const p: string[] = [];
  p.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" font-family="'Plus Jakarta Sans','Segoe UI',system-ui,sans-serif">`);
  p.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${PAPER}"/>`);

  // Balcony areas.
  for (const o of objs) {
    if (o.kind !== "balcony") continue;
    p.push(`<rect x="${px(o.x)}" y="${py(o.y)}" width="${s(o.w)}" height="${s(o.h)}" fill="#f2efe6" stroke="${INNER}" stroke-width="1.2" stroke-dasharray="3 3"/>`);
  }

  // Rooms: fill + wall stroke per part, then erase internal (shared) walls so a
  // composite room reads as one continuous space.
  for (const o of objs) {
    if (o.kind !== "room") continue;
    const fill = fillForType(o.type);
    for (const pt of o.parts) {
      p.push(`<rect x="${px(pt.x)}" y="${py(pt.y)}" width="${s(pt.w)}" height="${s(pt.h)}" fill="${fill}" stroke="${WALL}" stroke-width="2.4"/>`);
    }
    for (let i = 0; i < o.parts.length; i++)
      for (let j = i + 1; j < o.parts.length; j++) {
        const sw = sharedWall(o.parts[i], o.parts[j]);
        if (sw && sw.len > 0.1)
          p.push(`<line x1="${px(sw.x1)}" y1="${py(sw.y1)}" x2="${px(sw.x2)}" y2="${py(sw.y2)}" stroke="${fill}" stroke-width="3.4"/>`);
      }
  }

  for (const o of objs) if (o.kind === "window") p.push(drawWin(o, px, py));
  for (const o of objs) if (o.kind === "door") p.push(drawDoor(o, px, py, s));
  for (const o of objs) if (o.kind === "furn") p.push(drawFurn(o, px, py, s));

  // Labels.
  for (const o of objs) {
    if (o.kind === "room") {
      const lp = largestPart(o), cx = px(lp.x + lp.w / 2), cy = py(lp.y + lp.h / 2);
      const big = s(lp.w) > 58 && s(lp.h) > 40, ar = `${fmtM(roomArea(o))} m²`;
      if (big) {
        p.push(`<text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="12" font-weight="600" fill="${INK}">${esc(nameOf(o))}</text>`);
        p.push(`<text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="10.5" fill="${MUTED}">${ar}</text>`);
      } else {
        p.push(`<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="9.5" fill="${MUTED}">${ar}</text>`);
      }
    } else if (o.kind === "balcony") {
      p.push(`<text x="${px(o.x + o.w / 2)}" y="${py(o.y + o.h / 2) + 4}" text-anchor="middle" font-size="10" fill="${MUTED}">${esc(nameOf(o))}</text>`);
    }
  }

  const total = objs.reduce((a, o) => (o.kind === "room" ? a + roomArea(o) : a), 0);
  p.push(`<text x="${px(b.x)}" y="${(mT - 1.05) * scale}" font-size="16" font-weight="700" fill="${INK}">Kat planı · ${fmtM(total)} m²</text>`);

  // North arrow + scale bar.
  p.push(`<g transform="translate(${(W - mR * scale * 0.7).toFixed(1)} ${(mT * scale * 0.5).toFixed(1)})"><circle r="15" fill="none" stroke="${MUTED}" stroke-width="1"/><path d="M0 -12 L4 4 L0 0 L-4 4 Z" fill="${ACCENT}"/><text x="0" y="-17" text-anchor="middle" font-size="9" font-weight="700" fill="${INK}">K</text></g>`);
  const sbY = H - mB * scale * 0.5, sbX = px(b.x);
  p.push(`<line x1="${sbX}" y1="${sbY}" x2="${sbX + scale}" y2="${sbY}" stroke="${INK}" stroke-width="2"/><line x1="${sbX}" y1="${sbY - 4}" x2="${sbX}" y2="${sbY + 4}" stroke="${INK}" stroke-width="2"/><line x1="${sbX + scale}" y1="${sbY - 4}" x2="${sbX + scale}" y2="${sbY + 4}" stroke="${INK}" stroke-width="2"/><text x="${sbX + scale + 7}" y="${sbY + 4}" font-size="10" fill="${MUTED}">1 m</text>`);

  p.push("</svg>");
  return p.join("");
}

type Tx = (v: number) => number;
function drawWin(o: WindowObj, px: Tx, py: Tx): string {
  const a = px(o.x), b = py(o.y), d = o.vertical ? px(o.x) : px(o.x + o.w), f = o.vertical ? py(o.y + o.w) : py(o.y);
  return `<line x1="${a}" y1="${b}" x2="${d}" y2="${f}" stroke="${PAPER}" stroke-width="5"/><line x1="${a}" y1="${b}" x2="${d}" y2="${f}" stroke="${ACCENT}" stroke-width="1.4"/>`;
}
function drawDoor(o: DoorObj, px: Tx, py: Tx, s: Tx): string {
  const pap = `stroke="${PAPER}" stroke-width="6"`;
  if (!o.vertical) {
    const ty = o.y + o.swing * o.w;
    return `<line x1="${px(o.x)}" y1="${py(o.y)}" x2="${px(o.x + o.w)}" y2="${py(o.y)}" ${pap}/><line x1="${px(o.x)}" y1="${py(o.y)}" x2="${px(o.x)}" y2="${py(ty)}" stroke="${MUTED}" stroke-width="1.3"/><path d="M ${px(o.x)} ${py(ty)} A ${s(o.w)} ${s(o.w)} 0 0 ${o.swing > 0 ? 0 : 1} ${px(o.x + o.w)} ${py(o.y)}" fill="none" stroke="${MUTED}" stroke-width="1" stroke-opacity="0.55"/>`;
  }
  const tx = o.x + o.swing * o.w;
  return `<line x1="${px(o.x)}" y1="${py(o.y)}" x2="${px(o.x)}" y2="${py(o.y + o.w)}" ${pap}/><line x1="${px(o.x)}" y1="${py(o.y)}" x2="${px(tx)}" y2="${py(o.y)}" stroke="${MUTED}" stroke-width="1.3"/><path d="M ${px(tx)} ${py(o.y)} A ${s(o.w)} ${s(o.w)} 0 0 ${o.swing > 0 ? 1 : 0} ${px(o.x)} ${py(o.y + o.w)}" fill="none" stroke="${MUTED}" stroke-width="1" stroke-opacity="0.55"/>`;
}
function drawFurn(o: FurnObj, px: Tx, py: Tx, s: Tx): string {
  const port = o.h >= o.w, cx = o.x + o.w / 2, cy = o.y + o.h / 2;
  const st = `stroke="${FURN}" stroke-width="1" fill="none"`;
  const R = (x: number, y: number, w: number, h: number, rx?: number) =>
    `<rect x="${px(x)}" y="${py(y)}" width="${s(w)}" height="${s(h)}" ${rx ? `rx="${rx}" ` : ""}${st}/>`;
  const C = (x: number, y: number, r: number) => `<circle cx="${px(x)}" cy="${py(y)}" r="${s(r)}" ${st}/>`;
  const L = (a: number, b: number, c: number, d: number) => `<line x1="${px(a)}" y1="${py(b)}" x2="${px(c)}" y2="${py(d)}" stroke="${FURN}" stroke-width="1"/>`;
  switch (o.sym) {
    case "bed":
      return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1, 3) +
        (port ? L(o.x + 0.05, o.y + 0.55, o.x + o.w - 0.05, o.y + 0.55) : L(o.x + 0.55, o.y + 0.05, o.x + 0.55, o.y + o.h - 0.05));
    case "sofa":
      return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1, 4) +
        (port ? L(o.x + o.w - 0.35, o.y + 0.1, o.x + o.w - 0.35, o.y + o.h - 0.1) : L(o.x + 0.1, o.y + o.h - 0.35, o.x + o.w - 0.1, o.y + o.h - 0.35));
    case "dolap":
      return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1) +
        `<line x1="${px(o.x + 0.05)}" y1="${py(o.y + 0.05)}" x2="${px(o.x + o.w - 0.05)}" y2="${py(o.y + o.h - 0.05)}" stroke="${FURN}" stroke-width="0.8" stroke-opacity="0.6"/>`;
    case "mutfak":
      return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1) + C(o.x + 0.4, cy, 0.13) + C(o.x + 0.72, cy, 0.13) + C(o.x + o.w - 0.4, cy, 0.15);
    case "masa":
      return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1, 4);
    case "lavabo":
      return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1, 6) + C(cx, cy, Math.min(o.w, o.h) * 0.26);
    case "tv":
      return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1) + L(cx - 0.3, o.y + o.h + 0.03, cx + 0.3, o.y + o.h + 0.03);
    default:
      return R(o.x, o.y, o.w, o.h);
  }
}
