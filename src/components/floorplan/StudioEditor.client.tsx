"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PALETTE,
  RT_LABEL,
  RT_ORDER,
  SYM_LABEL,
  adjacentRooms,
  autoMergeCorridors,
  defaultTemplate,
  fillForType,
  fmtM,
  gridSnap,
  hitBox,
  largestPart,
  mergeRooms,
  nameOf,
  objBBox,
  rectsOf,
  roomArea,
  sharedWall,
  uid,
  type BalconyObj,
  type FurnObj,
  type DoorObj,
  type PaletteItem,
  type Rect,
  type RoomObj,
  type RoomType,
  type StudioObj,
  type WindowObj,
} from "@/lib/floorplan/studio";

// Interactive object-based studio editor. The canvas is drawn as an SVG string
// (fast, faithful port of the verified prototype) set via innerHTML; the palette,
// toolbar and side panel are React/Tailwind chrome. State lives in refs (mutated
// like a small imperative controller) with a tick to force re-render. Inputs
// update live (force) and snapshot history on blur so undo stays coarse.

const M = 26, OX = 24, OY = 22, VBW = 520, VBH = 380;
const INK = "#1f1d18", ACC = "#1f4a44", MUT = "#6c6557", PAPER = "#faf7f0",
  WALL = "#2a2720", INNER = "#4a453a", FURN = "#a89d86", GRID = "#e9e2d3", ARM = "#c2410c";

const X = (x: number) => OX + x * M;
const Y = (y: number) => OY + y * M;
const S = (v: number) => v * M;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type Ghost = { kind: StudioObj["kind"]; sym?: string; type?: RoomType; vertical: boolean; w: number; h: number; x: number; y: number };
type Drag =
  | { mode: "new"; t: PaletteItem; changed: boolean }
  | { mode: "move"; id: string; ox: number; oy: number; changed: boolean }
  | { mode: "resize"; id: string; corner: string; changed: boolean };

function glyph(o: FurnObj): string {
  const c = FURN, cx = o.x + o.w / 2, cy = o.y + o.h / 2, port = o.h >= o.w;
  const st = `stroke="${c}" stroke-width="1" fill="none"`;
  const R = (x: number, y: number, w: number, h: number, rx?: number) =>
    `<rect x="${X(x)}" y="${Y(y)}" width="${S(w)}" height="${S(h)}" ${rx ? `rx="${rx}" ` : ""}${st}/>`;
  const C = (x: number, y: number, r: number) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${S(r)}" ${st}/>`;
  const L = (a: number, b: number, d: number, f: number) => `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(d)}" y2="${Y(f)}" stroke="${c}" stroke-width="1"/>`;
  switch (o.sym) {
    case "bed": return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1, 3) + (port ? L(o.x + 0.05, o.y + 0.55, o.x + o.w - 0.05, o.y + 0.55) : L(o.x + 0.55, o.y + 0.05, o.x + 0.55, o.y + o.h - 0.05));
    case "sofa": return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1, 4) + (port ? L(o.x + o.w - 0.35, o.y + 0.1, o.x + o.w - 0.35, o.y + o.h - 0.1) : L(o.x + 0.1, o.y + o.h - 0.35, o.x + o.w - 0.1, o.y + o.h - 0.35));
    case "dolap": return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1) + `<line x1="${X(o.x + 0.05)}" y1="${Y(o.y + 0.05)}" x2="${X(o.x + o.w - 0.05)}" y2="${Y(o.y + o.h - 0.05)}" stroke="${c}" stroke-width="0.8" stroke-opacity="0.6"/>`;
    case "mutfak": return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1) + C(o.x + 0.4, cy, 0.13) + C(o.x + 0.72, cy, 0.13) + C(o.x + o.w - 0.4, cy, 0.15);
    case "masa": return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1, 4);
    case "lavabo": return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1, 6) + C(cx, cy, Math.min(o.w, o.h) * 0.26);
    case "tv": return R(o.x + 0.05, o.y + 0.05, o.w - 0.1, o.h - 0.1) + L(cx - 0.3, o.y + o.h + 0.03, cx + 0.3, o.y + o.h + 0.03);
    default: return R(o.x, o.y, o.w, o.h);
  }
}
function doorStr(o: DoorObj): string {
  const pap = `stroke="${PAPER}" stroke-width="6"`;
  if (!o.vertical) {
    const ty = o.y + o.swing * o.w;
    return `<line x1="${X(o.x)}" y1="${Y(o.y)}" x2="${X(o.x + o.w)}" y2="${Y(o.y)}" ${pap}/><line x1="${X(o.x)}" y1="${Y(o.y)}" x2="${X(o.x)}" y2="${Y(ty)}" stroke="${MUT}" stroke-width="1.3"/><path d="M ${X(o.x)} ${Y(ty)} A ${S(o.w)} ${S(o.w)} 0 0 ${o.swing > 0 ? 0 : 1} ${X(o.x + o.w)} ${Y(o.y)}" fill="none" stroke="${MUT}" stroke-width="1" stroke-opacity="0.5"/>`;
  }
  const tx = o.x + o.swing * o.w;
  return `<line x1="${X(o.x)}" y1="${Y(o.y)}" x2="${X(o.x)}" y2="${Y(o.y + o.w)}" ${pap}/><line x1="${X(o.x)}" y1="${Y(o.y)}" x2="${X(tx)}" y2="${Y(o.y)}" stroke="${MUT}" stroke-width="1.3"/><path d="M ${X(tx)} ${Y(o.y)} A ${S(o.w)} ${S(o.w)} 0 0 ${o.swing > 0 ? 1 : 0} ${X(o.x)} ${Y(o.y + o.w)}" fill="none" stroke="${MUT}" stroke-width="1" stroke-opacity="0.5"/>`;
}
function winStr(o: WindowObj): string {
  const a = X(o.x), b = Y(o.y), d = o.vertical ? X(o.x) : X(o.x + o.w), f = o.vertical ? Y(o.y + o.w) : Y(o.y);
  return `<line x1="${a}" y1="${b}" x2="${d}" y2="${f}" stroke="${PAPER}" stroke-width="6"/><line x1="${a}" y1="${b}" x2="${d}" y2="${f}" stroke="${ACC}" stroke-width="1.6"/>`;
}
function eraseInternal(o: RoomObj, color: string, w: number, acc: string[]): void {
  for (let i = 0; i < o.parts.length; i++)
    for (let j = i + 1; j < o.parts.length; j++) {
      const sw = sharedWall(o.parts[i], o.parts[j]);
      if (sw && sw.len > 0.1) acc.push(`<line x1="${X(sw.x1)}" y1="${Y(sw.y1)}" x2="${X(sw.x2)}" y2="${Y(sw.y2)}" stroke="${color}" stroke-width="${w}" style="pointer-events:none"/>`);
    }
}
function cornerHandles(id: string, r: Rect, p: string[]): void {
  ([["nw", r.x, r.y], ["ne", r.x + r.w, r.y], ["sw", r.x, r.y + r.h], ["se", r.x + r.w, r.y + r.h]] as const).forEach((cn) => {
    p.push(`<rect x="${X(cn[1]) - 7}" y="${Y(cn[2]) - 7}" width="14" height="14" rx="3" fill="${PAPER}" stroke="${ACC}" stroke-width="1.6" style="pointer-events:none"/><rect data-hnd="1" data-id="${id}" data-corner="${cn[0]}" x="${X(cn[1]) - 13}" y="${Y(cn[2]) - 13}" width="26" height="26" fill="transparent" style="cursor:nwse-resize"/>`);
  });
}

function buildSvg(objs: StudioObj[], selId: string | null, armId: string | null, ghost: Ghost | null): string {
  const p: string[] = [];
  p.push(`<rect data-bg="1" x="0" y="0" width="${VBW}" height="${VBH}" fill="${PAPER}"/>`);
  let g = "";
  for (let gx = 0; X(gx) < VBW; gx++) g += `<line x1="${X(gx)}" y1="0" x2="${X(gx)}" y2="${VBH}" stroke="${GRID}" stroke-width="1"/>`;
  for (let gy = 0; Y(gy) < VBH; gy++) g += `<line x1="0" y1="${Y(gy)}" x2="${VBW}" y2="${Y(gy)}" stroke="${GRID}" stroke-width="1"/>`;
  p.push(`<g style="pointer-events:none">${g}</g>`);
  for (const o of objs) if (o.kind === "balcony") p.push(`<rect data-obj="${o.id}" x="${X(o.x)}" y="${Y(o.y)}" width="${S(o.w)}" height="${S(o.h)}" fill="#f2efe6" stroke="${INNER}" stroke-width="1.4" stroke-dasharray="4 3" style="cursor:move"/>`);
  for (const o of objs) if (o.kind === "room") {
    for (const pt of o.parts) p.push(`<rect data-obj="${o.id}" x="${X(pt.x)}" y="${Y(pt.y)}" width="${S(pt.w)}" height="${S(pt.h)}" fill="${fillForType(o.type)}" stroke="${WALL}" stroke-width="2.4" style="cursor:move"/>`);
    eraseInternal(o, fillForType(o.type), 3.4, p);
  }
  for (const o of objs) if (o.kind === "window") p.push(winStr(o));
  for (const o of objs) if (o.kind === "door") p.push(doorStr(o));
  for (const o of objs) if (o.kind === "furn") {
    p.push(`<g style="pointer-events:none">${glyph(o)}</g>`);
    const h = hitBox(o);
    p.push(`<rect data-obj="${o.id}" x="${X(h.x)}" y="${Y(h.y)}" width="${S(h.w)}" height="${S(h.h)}" fill="transparent" style="cursor:move"/>`);
  }
  for (const o of objs) if (o.kind === "door" || o.kind === "window") {
    const h = hitBox(o);
    p.push(`<rect data-obj="${o.id}" x="${X(h.x)}" y="${Y(h.y)}" width="${S(h.w)}" height="${S(h.h)}" fill="transparent" style="cursor:move"/>`);
  }
  for (const o of objs) {
    if (o.kind === "room") {
      const lp = largestPart(o), cx = X(lp.x + lp.w / 2), cy = Y(lp.y + lp.h / 2), big = S(lp.w) > 52 && S(lp.h) > 36, ar = `${fmtM(roomArea(o))} m²`;
      if (big) p.push(`<text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="10.5" font-weight="500" fill="${INK}" style="pointer-events:none">${esc(nameOf(o))}</text><text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="9.5" fill="${MUT}" style="pointer-events:none">${ar}</text>`);
      else p.push(`<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="9" fill="${MUT}" style="pointer-events:none">${ar}</text>`);
    } else if (o.kind === "balcony") {
      p.push(`<text x="${X(o.x + o.w / 2)}" y="${Y(o.y + o.h / 2) + 3}" text-anchor="middle" font-size="9" fill="${MUT}" style="pointer-events:none">${esc(nameOf(o))}</text>`);
    }
  }
  const sbX = X(0.2), sbY = VBH - 8;
  p.push(`<g style="pointer-events:none"><line x1="${sbX}" y1="${sbY}" x2="${sbX + M}" y2="${sbY}" stroke="${INK}" stroke-width="2"/><line x1="${sbX}" y1="${sbY - 4}" x2="${sbX}" y2="${sbY + 4}" stroke="${INK}" stroke-width="2"/><line x1="${sbX + M}" y1="${sbY - 4}" x2="${sbX + M}" y2="${sbY + 4}" stroke="${INK}" stroke-width="2"/><text x="${sbX + M + 6}" y="${sbY + 4}" font-size="9.5" fill="${MUT}">1 m</text></g>`);
  if (armId) {
    const ma = objs.find((o) => o.id === armId);
    if (ma && ma.kind === "room") for (const pt of ma.parts) p.push(`<rect x="${X(pt.x)}" y="${Y(pt.y)}" width="${S(pt.w)}" height="${S(pt.h)}" fill="none" stroke="${ARM}" stroke-width="2" stroke-dasharray="4 3" style="pointer-events:none"/>`);
  }
  const so = objs.find((o) => o.id === selId);
  if (so && so.kind === "room") {
    for (const pt of so.parts) p.push(`<rect x="${X(pt.x)}" y="${Y(pt.y)}" width="${S(pt.w)}" height="${S(pt.h)}" fill="none" stroke="${ACC}" stroke-width="2.6" style="pointer-events:none"/>`);
    eraseInternal(so, fillForType(so.type), 3.4, p);
    if (so.parts.length === 1) cornerHandles(so.id, so.parts[0], p);
  } else if (so) {
    const h = hitBox(so), dash = so.kind !== "balcony";
    p.push(`<rect x="${X(h.x)}" y="${Y(h.y)}" width="${S(h.w)}" height="${S(h.h)}" fill="none" stroke="${ACC}" stroke-width="2.4"${dash ? ' stroke-dasharray="5 3"' : ""} style="pointer-events:none"/>`);
    if (so.kind === "furn" || so.kind === "balcony") cornerHandles(so.id, h, p);
  }
  if (ghost) {
    if (ghost.kind === "door" || ghost.kind === "window") {
      const a2 = X(ghost.x), b2 = Y(ghost.y), d2 = ghost.vertical ? X(ghost.x) : X(ghost.x + ghost.w), f2 = ghost.vertical ? Y(ghost.y + ghost.w) : Y(ghost.y);
      p.push(`<line x1="${a2}" y1="${b2}" x2="${d2}" y2="${f2}" stroke="${ACC}" stroke-width="3" stroke-dasharray="4 3" opacity="0.7" style="pointer-events:none"/>`);
    } else {
      p.push(`<rect x="${X(ghost.x)}" y="${Y(ghost.y)}" width="${S(ghost.w)}" height="${S(ghost.h)}" fill="rgba(31,74,68,0.08)" stroke="${ACC}" stroke-width="1.6" stroke-dasharray="4 3" style="pointer-events:none"/>`);
    }
  }
  return p.join("");
}

function snapMove(objs: StudioObj[], o: StudioObj): void {
  const moving: Rect | null = o.kind === "room" ? (o.parts.length === 1 ? o.parts[0] : null) : o.kind === "balcony" ? o : null;
  if (!moving) return;
  const th = 0.28;
  for (const other of objs) {
    if (other === o || (other.kind !== "room" && other.kind !== "balcony")) continue;
    for (const r of rectsOf(other)) {
      const rl = r.x, rr = r.x + r.w, rt = r.y, rb = r.y + r.h, L = moving.x, R = moving.x + moving.w, Tp = moving.y, B = moving.y + moving.h;
      if (Math.abs(L - rr) < th) moving.x = rr; else if (Math.abs(R - rl) < th) moving.x = rl - moving.w; else if (Math.abs(L - rl) < th) moving.x = rl; else if (Math.abs(R - rr) < th) moving.x = rr - moving.w;
      if (Math.abs(Tp - rb) < th) moving.y = rb; else if (Math.abs(B - rt) < th) moving.y = rt - moving.h; else if (Math.abs(Tp - rt) < th) moving.y = rt; else if (Math.abs(B - rb) < th) moving.y = rb - moving.h;
    }
  }
}
function snapOpen(objs: StudioObj[], o: DoorObj | WindowObj): void {
  const th = 0.42;
  for (const r of objs) {
    const rects: Rect[] | null = r.kind === "room" ? r.parts : r.kind === "balcony" ? [{ x: r.x, y: r.y, w: r.w, h: r.h }] : null;
    if (!rects) continue;
    for (const rc of rects) {
      if (o.vertical) [rc.x, rc.x + rc.w].forEach((ex) => { if (Math.abs(o.x - ex) < th && o.y + o.w > rc.y - 0.15 && o.y < rc.y + rc.h + 0.15) o.x = ex; });
      else [rc.y, rc.y + rc.h].forEach((ey) => { if (Math.abs(o.y - ey) < th && o.x + o.w > rc.x - 0.15 && o.x < rc.x + rc.w + 0.15) o.y = ey; });
    }
  }
}
function resizeRect(rect: Rect, cn: string, px: number, py: number): void {
  const mn = 0.8, r = rect.x + rect.w, b = rect.y + rect.h;
  if (cn.indexOf("e") >= 0) rect.w = Math.max(mn, gridSnap(px) - rect.x);
  if (cn.indexOf("s") >= 0) rect.h = Math.max(mn, gridSnap(py) - rect.y);
  if (cn.indexOf("w") >= 0) { const nx = Math.min(gridSnap(px), r - mn); rect.w = r - nx; rect.x = nx; }
  if (cn.indexOf("n") >= 0) { const ny = Math.min(gridSnap(py), b - mn); rect.h = b - ny; rect.y = ny; }
}
function makeObj(t: PaletteItem, x: number, y: number): StudioObj {
  if (t.kind === "room") return { id: uid(), kind: "room", type: t.type ?? "yatak", parts: [{ x, y, w: t.w, h: t.h }] };
  if (t.kind === "balcony") return { id: uid(), kind: "balcony", x, y, w: t.w, h: t.h };
  if (t.kind === "furn") return { id: uid(), kind: "furn", sym: t.sym ?? "masa", x, y, w: t.w, h: t.h };
  if (t.kind === "door") return { id: uid(), kind: "door", x, y, w: t.w, vertical: false, swing: 1 };
  return { id: uid(), kind: "window", x, y, w: t.w, vertical: false };
}

type ViewState = { objs: StudioObj[]; selId: string | null; armId: string | null; hint: string; ghost: Ghost | null; canUndo: boolean; canRedo: boolean };
const HINT_DEFAULT = "Sağ tık / Space ile iki odayı birleştir · Backspace siler";

export function StudioEditor({ initial, onChange }: { initial?: StudioObj[]; onChange?: (objs: StudioObj[]) => void }) {
  const [initObjs] = useState<StudioObj[]>(() => initial ?? defaultTemplate());
  const objsRef = useRef<StudioObj[]>(initObjs);
  const selRef = useRef<string | null>(null);
  const armRef = useRef<string | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const ghostRef = useRef<Ghost | null>(null);
  const histRef = useRef<string[]>([]);
  const hidxRef = useRef<number>(-1);
  const addNRef = useRef<number>(0);
  const hintRef = useRef<string>(HINT_DEFAULT);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const onChangeRef = useRef(onChange);
  const [view, setView] = useState<ViewState>(() => ({ objs: initObjs, selId: null, armId: null, hint: HINT_DEFAULT, ghost: null, canUndo: false, canRedo: false }));

  useEffect(() => { onChangeRef.current = onChange; });

  // Publish refs → React state. Refs hold the working model (mutated live during
  // drag); render reads only `view`, never refs (react-hooks/refs).
  const sync = useCallback(() => {
    setView({
      objs: objsRef.current, selId: selRef.current, armId: armRef.current, hint: hintRef.current, ghost: ghostRef.current,
      canUndo: hidxRef.current > 0, canRedo: hidxRef.current < histRef.current.length - 1,
    });
  }, []);
  const byId = useCallback((id: string | null) => (id ? objsRef.current.find((o) => o.id === id) ?? null : null), []);
  const toM = useCallback((e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(ctm.inverse());
    return { x: (q.x - OX) / M, y: (q.y - OY) / M };
  }, []);

  const pushH = useCallback(() => {
    const snap = JSON.stringify(objsRef.current);
    if (histRef.current[hidxRef.current] === snap) return;
    histRef.current = histRef.current.slice(0, hidxRef.current + 1);
    histRef.current.push(snap);
    hidxRef.current = histRef.current.length - 1;
  }, []);
  const commit = useCallback(() => { pushH(); onChangeRef.current?.(objsRef.current); sync(); }, [pushH, sync]);
  const live = useCallback((fn: () => void) => { fn(); sync(); }, [sync]);
  const applyH = useCallback(() => {
    objsRef.current = JSON.parse(histRef.current[hidxRef.current]) as StudioObj[];
    armRef.current = null;
    onChangeRef.current?.(objsRef.current);
    sync();
  }, [sync]);
  const undo = useCallback(() => { if (hidxRef.current > 0) { hidxRef.current--; applyH(); } }, [applyH]);
  const redo = useCallback(() => { if (hidxRef.current < histRef.current.length - 1) { hidxRef.current++; applyH(); } }, [applyH]);
  const flash = useCallback((m: string) => { hintRef.current = m; sync(); }, [sync]);
  const patch = useCallback((fn: () => void) => { fn(); commit(); }, [commit]);

  const tryMerge = useCallback((targetId: string): boolean => {
    const arm = armRef.current;
    if (!arm || arm === targetId) return false;
    const a = byId(arm), b = byId(targetId);
    if (a && b && a.kind === "room" && b.kind === "room") {
      if (adjacentRooms(a, b)) {
        objsRef.current = autoMergeCorridors(mergeRooms(objsRef.current, arm, targetId));
        selRef.current = arm; armRef.current = null; hintRef.current = "Birleştirildi"; commit(); return true;
      }
      armRef.current = null; hintRef.current = "Komşu duvar yok"; sync();
    }
    return false;
  }, [byId, commit, sync]);

  const delSel = useCallback(() => {
    const id = selRef.current;
    if (!id) return;
    objsRef.current = objsRef.current.filter((o) => o.id !== id);
    selRef.current = null; hintRef.current = "Silindi"; commit();
  }, [commit]);
  const armMerge = useCallback(() => {
    const o = byId(selRef.current);
    if (o && o.kind === "room") { armRef.current = o.id; flash("Birleştir: komşu odaya dokun"); }
  }, [byId, flash]);
  const splitRoom = useCallback((o: RoomObj) => patch(() => {
    const extra = o.parts.slice(1);
    o.parts = [o.parts[0]];
    for (const pt of extra) objsRef.current = objsRef.current.concat({ id: uid(), kind: "room", type: o.type, parts: [pt] });
  }), [patch]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      if (drag.mode === "new") {
        const svg = svgRef.current;
        const rect = svg?.getBoundingClientRect();
        const over = rect ? e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom : false;
        if (over) {
          const p = toM(e), t = drag.t, hh = t.h || 0;
          const gh: Ghost = { kind: t.kind, sym: t.sym, type: t.type, vertical: false, w: t.w, h: hh, x: gridSnap(p.x - t.w / 2), y: gridSnap(p.y - hh / 2) };
          if (t.kind === "door" || t.kind === "window") { gh.x = gridSnap(p.x); gh.y = gridSnap(p.y); }
          ghostRef.current = gh;
        } else ghostRef.current = null;
        sync();
        return;
      }
      const o = byId(drag.id);
      if (!o) return;
      const p2 = toM(e);
      if (drag.mode === "move") {
        if (o.kind === "room") {
          const bb = objBBox(o), nx = gridSnap(p2.x - drag.ox), ny = gridSnap(p2.y - drag.oy), dx = nx - bb.x, dy = ny - bb.y;
          for (const pt of o.parts) { pt.x += dx; pt.y += dy; }
          snapMove(objsRef.current, o);
        } else {
          o.x = gridSnap(p2.x - drag.ox); o.y = gridSnap(p2.y - drag.oy);
          if (o.kind === "balcony") snapMove(objsRef.current, o);
          if (o.kind === "door" || o.kind === "window") snapOpen(objsRef.current, o);
        }
      } else if (drag.mode === "resize") {
        const rr = o.kind === "room" ? o.parts[0] : (o as FurnObj);
        resizeRect(rr, drag.corner, p2.x, p2.y);
      }
      drag.changed = true;
      sync();
    };
    const onUp = () => {
      const drag = dragRef.current;
      if (!drag) return;
      if (drag.mode === "new") {
        const gh = ghostRef.current;
        let no: StudioObj;
        if (gh) no = makeObj(drag.t, gh.x, gh.y);
        else { addNRef.current = (addNRef.current + 1) % 6; const off = gridSnap(3 + addNRef.current * 0.4); no = makeObj(drag.t, off, off); }
        objsRef.current = objsRef.current.concat(no);
        if (no.kind === "door" || no.kind === "window") snapOpen(objsRef.current, no);
        if (no.kind === "room" && no.type === "koridor") objsRef.current = autoMergeCorridors(objsRef.current);
        selRef.current = no.id; ghostRef.current = null; dragRef.current = null; hintRef.current = "Eklendi";
        commit();
        return;
      }
      const mo = byId(drag.id);
      if (mo && mo.kind === "room" && mo.type === "koridor") objsRef.current = autoMergeCorridors(objsRef.current);
      const changed = drag.changed;
      dragRef.current = null;
      if (changed) commit(); else sync();
    };
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA")) return;
      if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || e.key === "Y")) { e.preventDefault(); redo(); return; }
      if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); delSel(); return; }
      if (e.key === " " || e.code === "Space") { e.preventDefault(); armMerge(); return; }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("keydown", onKey); };
  }, [byId, toM, sync, commit, undo, redo, delSel, armMerge]);

  useEffect(() => { if (hidxRef.current < 0) { pushH(); onChangeRef.current?.(objsRef.current); sync(); } }, [pushH, sync]);

  const onSvgPointerDown = useCallback((e: React.PointerEvent) => {
    const el = e.target as Element;
    const hn = el.closest("[data-hnd]");
    if (hn) { e.preventDefault(); const id = hn.getAttribute("data-id")!; selRef.current = id; dragRef.current = { mode: "resize", id, corner: hn.getAttribute("data-corner")!, changed: false }; sync(); return; }
    const ob = el.closest("[data-obj]");
    if (ob) {
      e.preventDefault();
      const id = ob.getAttribute("data-obj")!;
      if (armRef.current && tryMerge(id)) return;
      const o = byId(id)!, p = toM(e);
      selRef.current = id;
      const ref = o.kind === "room" ? (() => { const bb = objBBox(o); return { x: p.x - bb.x, y: p.y - bb.y }; })() : { x: p.x - (o as FurnObj).x, y: p.y - (o as FurnObj).y };
      dragRef.current = { mode: "move", id, ox: ref.x, oy: ref.y, changed: false };
      sync();
      return;
    }
    if (el.closest("[data-bg]")) { selRef.current = null; armRef.current = null; sync(); }
  }, [byId, toM, tryMerge, sync]);

  const onSvgContextMenu = useCallback((e: React.MouseEvent) => {
    const ob = (e.target as Element).closest("[data-obj]");
    if (!ob) return;
    const o = byId(ob.getAttribute("data-obj"));
    if (o && o.kind === "room") { e.preventDefault(); if (tryMerge(o.id)) return; armRef.current = o.id; selRef.current = o.id; flash("Birleştir: komşu odaya dokun"); }
  }, [byId, tryMerge, flash]);

  const startNew = (t: PaletteItem) => (e: React.PointerEvent) => { e.preventDefault(); dragRef.current = { mode: "new", t, changed: false }; ghostRef.current = null; };

  // ── render (reads `view` only — never refs) ──────────────────────────────────
  const objs = view.objs;
  const sel = objs.find((o) => o.id === view.selId) ?? null;
  const canUndo = view.canUndo;
  const canRedo = view.canRedo;
  const roomCount = objs.filter((o) => o.kind === "room").length;
  const irr = objs.filter((o) => o.kind === "room" && (o as RoomObj).parts.length > 1).length;
  const furnCount = objs.filter((o) => o.kind === "furn").length;

  const fld = "w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none";
  const lbl = "mb-1 block text-[10px] uppercase tracking-wide text-muted";
  const pbtn = "flex w-full items-center justify-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-xs transition hover:border-accent";
  const groups = ["Ekle", "Açıklık", "Mobilya"] as const;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={undo} disabled={!canUndo} className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm transition hover:border-accent disabled:opacity-40">↶ Geri</button>
        <button type="button" onClick={redo} disabled={!canRedo} className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm transition hover:border-accent disabled:opacity-40">İleri ↷</button>
        <button type="button" onClick={() => patch(() => { objsRef.current = defaultTemplate(); selRef.current = null; armRef.current = null; })} className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm transition hover:border-accent">Şablondan başla</button>
        <button type="button" disabled title="Yakında: taramadan otomatik plan" className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm opacity-40">Taramadan içe aktar</button>
        <span className="text-xs text-muted">{view.hint}</span>
        <span className="ml-auto text-xs text-muted">{roomCount} oda{irr ? ` (${irr} şekilsiz)` : ""} · {furnCount} mobilya</span>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="w-full shrink-0 lg:w-28">
          {groups.map((grp) => (
            <div key={grp}>
              <p className="mb-1.5 mt-2 text-[10px] uppercase tracking-[0.12em] text-muted">{grp}</p>
              <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
                {PALETTE.filter((it) => it.group === grp).map((it, i) => (
                  <button key={grp + i} type="button" onPointerDown={startNew(it)} className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-xs transition hover:border-accent" style={{ touchAction: "none", cursor: "grab" }}>
                    {it.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-[#faf7f0]">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VBW} ${VBH}`}
            width="100%"
            style={{ display: "block", height: "auto", touchAction: "none" }}
            onPointerDown={onSvgPointerDown}
            onContextMenu={onSvgContextMenu}
            dangerouslySetInnerHTML={{ __html: buildSvg(objs, view.selId, view.armId, view.ghost) }}
          />
        </div>

        <div className="w-full shrink-0 lg:w-52">
          {!sel ? (
            <div className="rounded-xl border border-dashed border-border p-4 text-xs leading-relaxed text-muted">
              <b className="text-foreground">Paletten ekle.</b> Bir çipe dokun ya da tuvale sürükle. İki odayı birleştirmek için birine sağ tıkla (veya seçip <b className="text-foreground">Space</b>), sonra komşu odaya dokun. <b className="text-foreground">Backspace</b> seçili nesneyi siler.
            </div>
          ) : (
            <div key={sel.id} className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3.5">
              <p className="text-sm font-medium">
                {sel.kind === "room" ? "Seçili oda" : sel.kind === "balcony" ? "Balkon" : sel.kind === "door" ? "Kapı" : sel.kind === "window" ? "Pencere" : "Mobilya"}
              </p>
              {sel.kind === "room" && <RoomPanel o={sel} live={live} commit={commit} patch={patch} armMerge={armMerge} split={splitRoom} fld={fld} lbl={lbl} pbtn={pbtn} />}
              {sel.kind === "balcony" && <BalconyPanel o={sel} live={live} commit={commit} fld={fld} lbl={lbl} />}
              {sel.kind === "furn" && <FurnPanel o={sel} live={live} commit={commit} patch={patch} fld={fld} lbl={lbl} pbtn={pbtn} />}
              {sel.kind === "door" && <DoorPanel o={sel} live={live} commit={commit} patch={patch} fld={fld} lbl={lbl} pbtn={pbtn} />}
              {sel.kind === "window" && <WindowPanel o={sel} live={live} commit={commit} patch={patch} fld={fld} lbl={lbl} pbtn={pbtn} />}
              <button type="button" onClick={delSel} className="rounded-lg border border-rose-500/40 px-2 py-1.5 text-xs text-rose-600 transition hover:bg-rose-500/10">Sil (Backspace)</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type Live = (fn: () => void) => void;
type Commit = () => void;
type Patch = (fn: () => void) => void;

function DimRow({ rect, live, commit, fld, lbl }: { rect: Rect; live: Live; commit: Commit; fld: string; lbl: string }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      <div><label className={lbl}>En</label><input type="number" step="0.1" defaultValue={rect.w.toFixed(1)} onChange={(e) => { const v = parseFloat(e.target.value); if (v >= 0.4) live(() => { rect.w = v; }); }} onBlur={commit} className={fld} /></div>
      <div><label className={lbl}>Boy</label><input type="number" step="0.1" defaultValue={rect.h.toFixed(1)} onChange={(e) => { const v = parseFloat(e.target.value); if (v >= 0.4) live(() => { rect.h = v; }); }} onBlur={commit} className={fld} /></div>
      <div><label className={lbl}>Alan</label><input value={fmtM(rect.w * rect.h)} disabled className={fld} /></div>
    </div>
  );
}
function RoomPanel({ o, live, commit, patch, armMerge, split, fld, lbl, pbtn }: { o: RoomObj; live: Live; commit: Commit; patch: Patch; armMerge: () => void; split: (o: RoomObj) => void; fld: string; lbl: string; pbtn: string }) {
  const merged = o.parts.length > 1;
  return (
    <>
      <div><label className={lbl}>Ad</label><input defaultValue={nameOf(o)} onChange={(e) => live(() => { o.name = e.target.value; })} onBlur={commit} className={fld} /></div>
      <div><label className={lbl}>Tür</label>
        <select defaultValue={o.type} onChange={(e) => patch(() => { o.type = e.target.value as RoomType; delete o.name; })} className={fld}>
          {RT_ORDER.map((t) => <option key={t} value={t}>{RT_LABEL[t]}</option>)}
        </select>
      </div>
      {merged
        ? <p className="text-[11px] text-muted">{o.parts.length} parça · {fmtM(roomArea(o))} m² (şekilsiz)</p>
        : <DimRow rect={o.parts[0]} live={live} commit={commit} fld={fld} lbl={lbl} />}
      <button type="button" onClick={armMerge} className={pbtn}>Birleştir (Space)</button>
      {merged && <button type="button" onClick={() => split(o)} className={pbtn}>Parçalara ayır</button>}
    </>
  );
}
function BalconyPanel({ o, live, commit, fld, lbl }: { o: BalconyObj; live: Live; commit: Commit; fld: string; lbl: string }) {
  return (
    <>
      <div><label className={lbl}>Ad</label><input defaultValue={nameOf(o)} onChange={(e) => live(() => { o.name = e.target.value; })} onBlur={commit} className={fld} /></div>
      <DimRow rect={o} live={live} commit={commit} fld={fld} lbl={lbl} />
    </>
  );
}
function FurnPanel({ o, live, commit, patch, fld, lbl, pbtn }: { o: FurnObj; live: Live; commit: Commit; patch: Patch; fld: string; lbl: string; pbtn: string }) {
  return (
    <>
      <div><label className={lbl}>Tür</label>
        <select defaultValue={o.sym} onChange={(e) => patch(() => { o.sym = e.target.value as FurnObj["sym"]; })} className={fld}>
          {(Object.keys(SYM_LABEL) as FurnObj["sym"][]).map((s) => <option key={s} value={s}>{SYM_LABEL[s]}</option>)}
        </select>
      </div>
      <DimRow rect={o} live={live} commit={commit} fld={fld} lbl={lbl} />
      <button type="button" onClick={() => patch(() => { const t = o.w; o.w = o.h; o.h = t; })} className={pbtn}>Döndür 90°</button>
    </>
  );
}
function DoorPanel({ o, live, commit, patch, fld, lbl, pbtn }: { o: DoorObj; live: Live; commit: Commit; patch: Patch; fld: string; lbl: string; pbtn: string }) {
  return (
    <>
      <div><label className={lbl}>Genişlik m</label><input type="number" step="0.1" defaultValue={o.w.toFixed(1)} onChange={(e) => { const v = parseFloat(e.target.value); if (v >= 0.4) live(() => { o.w = v; }); }} onBlur={commit} className={fld} /></div>
      <div className="grid grid-cols-2 gap-1.5">
        <button type="button" onClick={() => patch(() => { o.swing = (o.swing * -1) as 1 | -1; })} className={pbtn}>Yönü çevir</button>
        <button type="button" onClick={() => patch(() => { o.vertical = !o.vertical; })} className={pbtn}>Döndür</button>
      </div>
    </>
  );
}
function WindowPanel({ o, live, commit, patch, fld, lbl, pbtn }: { o: WindowObj; live: Live; commit: Commit; patch: Patch; fld: string; lbl: string; pbtn: string }) {
  return (
    <>
      <div><label className={lbl}>Genişlik m</label><input type="number" step="0.1" defaultValue={o.w.toFixed(1)} onChange={(e) => { const v = parseFloat(e.target.value); if (v >= 0.4) live(() => { o.w = v; }); }} onBlur={commit} className={fld} /></div>
      <button type="button" onClick={() => patch(() => { o.vertical = !o.vertical; })} className={pbtn}>Döndür</button>
    </>
  );
}
