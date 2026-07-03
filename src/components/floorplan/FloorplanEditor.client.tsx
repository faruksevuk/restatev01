"use client";

import { Fragment, useMemo, useState, type ReactNode } from "react";
import { Stage, Layer, Rect, Text, Line, Path } from "react-konva";
import {
  leafRects,
  doorGeom,
  planBounds,
  sharedWall,
  type FloorPlan,
  type Node,
  type Leaf,
  type Door,
} from "@/lib/floorplan/model";
import { ROOM_LABELS, ROOM_ZONE, ZONE_FILL, isCirculation, type Rect as MRect, type RoomType } from "@/lib/floorplan/types";

const SCALE = 46;
const GRID = 0.25;
const MIN_ROOM = 1.2; // metres — smallest a wall drag may leave
const CIRC = "#efeadf";
const snap = (m: number) => Math.round(m / GRID) * GRID;

const TYPE_OPTIONS: RoomType[] = ["salon", "ebeveyn", "yatak", "cocuk", "mutfak", "banyo", "ebeveyn_banyo", "wc", "antre", "koridor"];

let counter = 1000;
const uid = (p: string) => `${p}${counter++}`;

// ── immutable tree ops ──────────────────────────────────────────────────────
function setPos(node: Node, id: string, pos: number): Node {
  if (node.kind === "leaf") return node;
  if (node.id === id) return { ...node, pos };
  return { ...node, a: setPos(node.a, id, pos), b: setPos(node.b, id, pos) };
}
function replaceLeaf(node: Node, id: string, repl: Node): Node {
  if (node.kind === "leaf") return node.id === id ? repl : node;
  return { ...node, a: replaceLeaf(node.a, id, repl), b: replaceLeaf(node.b, id, repl) };
}
function patchLeaf(node: Node, id: string, patch: Partial<Leaf["room"]>): Node {
  if (node.kind === "leaf") return node.id === id && node.room ? { ...node, room: { ...node.room, ...patch } } : node;
  return { ...node, a: patchLeaf(node.a, id, patch), b: patchLeaf(node.b, id, patch) };
}
function removeLeaf(node: Node, id: string): Node {
  if (node.kind === "leaf") return node;
  if (node.a.kind === "leaf" && node.a.id === id) return node.b;
  if (node.b.kind === "leaf" && node.b.id === id) return node.a;
  return { ...node, a: removeLeaf(node.a, id), b: removeLeaf(node.b, id) };
}

// split handles (draggable walls)
type Handle = { id: string; dir: "v" | "h"; x: number; y: number; len: number; rect: MRect };
function collectSplits(node: Node, rect: MRect, out: Handle[]): void {
  if (node.kind !== "split") return;
  if (node.dir === "v") {
    const xm = rect.x + rect.w * node.pos;
    out.push({ id: node.id, dir: "v", x: xm, y: rect.y, len: rect.h, rect });
    collectSplits(node.a, { x: rect.x, y: rect.y, w: rect.w * node.pos, h: rect.h }, out);
    collectSplits(node.b, { x: xm, y: rect.y, w: rect.w - rect.w * node.pos, h: rect.h }, out);
  } else {
    const ym = rect.y + rect.h * node.pos;
    out.push({ id: node.id, dir: "h", x: rect.x, y: ym, len: rect.w, rect });
    collectSplits(node.a, { x: rect.x, y: rect.y, w: rect.w, h: rect.h * node.pos }, out);
    collectSplits(node.b, { x: rect.x, y: rect.y + rect.h * node.pos, w: rect.w, h: rect.h - rect.h * node.pos }, out);
  }
}

export function FloorplanEditor({ plan, onPlanChange }: { plan: FloorPlan; onPlanChange: (p: FloorPlan) => void }) {
  const [selLeaf, setSelLeaf] = useState<string | null>(null);
  const [selDoor, setSelDoor] = useState<string | null>(null);

  const b = useMemo(() => planBounds(plan), [plan]);
  const placed = useMemo(() => leafRects(plan.root, plan.footprint), [plan]);
  const placedMap = useMemo(() => new Map(placed.map((p) => [p.id, p] as const)), [placed]);
  const handles = useMemo(() => { const h: Handle[] = []; collectSplits(plan.root, plan.footprint, h); return h; }, [plan]);

  const pad = 1.4;
  const stageW = Math.round((b.w + pad * 2) * SCALE);
  const stageH = Math.round((b.h + pad * 2) * SCALE);
  const ox = (-b.minX + pad) * SCALE;
  const oy = (-b.minY + pad) * SCALE;
  const X = (x: number) => ox + x * SCALE;
  const Y = (y: number) => oy + y * SCALE;

  const selectedRoom = placed.find((p) => p.id === selLeaf && p.room)?.room ?? null;
  const selectedDoor = plan.doors.find((d) => d.id === selDoor) ?? null;

  const update = (root: Node) => onPlanChange({ ...plan, root });
  const setDoors = (doors: Door[]) => onPlanChange({ ...plan, doors });

  function splitRoom(dir: "v" | "h") {
    if (!selLeaf) return;
    const leaf = placed.find((p) => p.id === selLeaf);
    if (!leaf?.room) return;
    const nl: Leaf = { kind: "leaf", id: uid("r"), room: { type: "yatak", label: ROOM_LABELS.yatak } };
    const orig: Leaf = { kind: "leaf", id: selLeaf, room: leaf.room };
    update(replaceLeaf(plan.root, selLeaf, { kind: "split", id: uid("s"), dir, pos: 0.5, a: orig, b: nl }));
  }
  function deleteRoom() {
    if (!selLeaf) return;
    onPlanChange({ ...plan, root: removeLeaf(plan.root, selLeaf), doors: plan.doors.filter((d) => d.a !== selLeaf && d.b !== selLeaf) });
    setSelLeaf(null);
  }
  function addDoor() {
    if (!selLeaf) return;
    const rr = placedMap.get(selLeaf)!.rect;
    let best: { id: string; len: number } | null = null;
    for (const p of placed) {
      if (p.id === selLeaf || !p.room) continue;
      const seg = sharedWall(rr, p.rect);
      if (seg && seg.len >= 0.9 && (!best || seg.len > best.len)) best = { id: p.id, len: seg.len };
    }
    if (best) setDoors([...plan.doors, { id: uid("d"), a: selLeaf, b: best.id, offset: 0.5, width: 0.9, swing: 1, kind: "interior" }]);
  }

  // grid
  const grid: ReactNode[] = [];
  for (let gx = Math.floor(b.minX); gx <= Math.ceil(b.maxX); gx++) grid.push(<Line key={`gx${gx}`} points={[X(gx), Y(b.minY), X(gx), Y(b.maxY)]} stroke="#e4ddcf" strokeWidth={1} />);
  for (let gy = Math.floor(b.minY); gy <= Math.ceil(b.maxY); gy++) grid.push(<Line key={`gy${gy}`} points={[X(b.minX), Y(gy), X(b.maxX), Y(gy)]} stroke="#e4ddcf" strokeWidth={1} />);

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      <div className="overflow-auto rounded-2xl border border-border bg-[#faf7f0]">
        <Stage width={stageW} height={stageH} onMouseDown={(e) => { if (e.target === e.target.getStage()) { setSelLeaf(null); setSelDoor(null); } }}>
          <Layer listening={false}>{grid}</Layer>

          {/* Rooms + balconies */}
          <Layer>
            {placed.filter((p) => p.room).map((p) => {
              const t = p.room!.type;
              const fill = isCirculation(t) ? CIRC : ZONE_FILL[ROOM_ZONE[t]];
              return (
                <Rect
                  key={p.id}
                  x={X(p.rect.x)} y={Y(p.rect.y)} width={p.rect.w * SCALE} height={p.rect.h * SCALE}
                  fill={fill} stroke={p.id === selLeaf ? "#1f4a44" : "#4a453a"} strokeWidth={p.id === selLeaf ? 2.5 : 1.6}
                  onClick={() => { setSelLeaf(p.id); setSelDoor(null); }} onTap={() => { setSelLeaf(p.id); setSelDoor(null); }}
                />
              );
            })}
            {placed.filter((p) => p.room).map((p) => {
              const area = (p.rect.w * p.rect.h).toFixed(1).replace(".", ",");
              const showName = p.rect.w * SCALE > 60 && p.rect.h * SCALE > 40;
              return (
                <Text key={`t${p.id}`} listening={false} x={X(p.rect.x)} y={Y(p.rect.y) + (p.rect.h * SCALE) / 2 - (showName ? 15 : 6)} width={p.rect.w * SCALE}
                  align="center" text={showName ? `${p.room!.label}\n${area} m²` : `${area} m²`} fontSize={showName ? 12 : 10}
                  fontStyle={showName ? "600" : "normal"} fill={showName ? "#1f1d18" : "#6c6557"} lineHeight={1.35} />
              );
            })}
            {plan.balconies.map((bl) => (
              <Rect key={bl.id} x={X(bl.rect.x)} y={Y(bl.rect.y)} width={bl.rect.w * SCALE} height={bl.rect.h * SCALE} fill="#f2efe6" stroke="#4a453a" strokeWidth={1.2} dash={[6, 4]} listening={false} />
            ))}
          </Layer>

          {/* Footprint outline */}
          <Layer listening={false}>
            <Rect x={X(plan.footprint.x)} y={Y(plan.footprint.y)} width={plan.footprint.w * SCALE} height={plan.footprint.h * SCALE} stroke="#2a2720" strokeWidth={4.5} />
          </Layer>

          {/* Doors */}
          <Layer>
            {plan.doors.map((d) => {
              const g = doorGeom(d, placedMap, plan.balconies);
              if (!g) return null;
              const w = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
              const tipX = g.x1 + g.nx * w, tipY = g.y1 + g.ny * w;
              const sweep = g.nx * (g.y2 - g.y1) - g.ny * (g.x2 - g.x1) > 0 ? 1 : 0;
              const sel = d.id === selDoor;
              const col = sel ? "#c2410c" : d.kind === "entry" ? "#1f4a44" : "#6c6557";
              return (
                <Fragment key={d.id}>
                  <Line points={[X(g.x1), Y(g.y1), X(g.x2), Y(g.y2)]} stroke="#faf7f0" strokeWidth={d.kind === "entry" ? 7 : 6} listening={false} />
                  <Line points={[X(g.x1), Y(g.y1), X(tipX), Y(tipY)]} stroke={col} strokeWidth={d.kind === "entry" ? 2 : 1.4} listening={false} />
                  <Path data={`M ${X(tipX)} ${Y(tipY)} A ${w * SCALE} ${w * SCALE} 0 0 ${sweep} ${X(g.x2)} ${Y(g.y2)}`} stroke={col} strokeWidth={1} opacity={0.6} listening={false} />
                  <Line points={[X(g.x1), Y(g.y1), X(g.x2), Y(g.y2)]} stroke="#c2410c" strokeWidth={12} opacity={0.001} onClick={() => { setSelDoor(d.id); setSelLeaf(null); }} onTap={() => { setSelDoor(d.id); setSelLeaf(null); }} />
                </Fragment>
              );
            })}
          </Layer>

          {/* Wall handles (drag to move a wall) */}
          <Layer>
            {handles.map((h) => {
              const vertical = h.dir === "v";
              return (
                <Rect
                  key={h.id}
                  x={X(h.x) - (vertical ? 4 : 0)} y={Y(h.y) - (vertical ? 0 : 4)}
                  width={vertical ? 8 : h.len * SCALE} height={vertical ? h.len * SCALE : 8}
                  fill="#1f4a44" opacity={0.0} draggable
                  onMouseEnter={(e) => { const st = e.target.getStage(); if (st) st.container().style.cursor = vertical ? "ew-resize" : "ns-resize"; }}
                  onMouseLeave={(e) => { const st = e.target.getStage(); if (st) st.container().style.cursor = "default"; }}
                  dragBoundFunc={(pos) => {
                    if (vertical) {
                      const min = X(h.rect.x + MIN_ROOM), max = X(h.rect.x + h.rect.w - MIN_ROOM);
                      return { x: Math.max(min, Math.min(max, pos.x)), y: Y(h.y) };
                    }
                    const min = Y(h.rect.y + MIN_ROOM), max = Y(h.rect.y + h.rect.h - MIN_ROOM);
                    return { x: X(h.x), y: Math.max(min, Math.min(max, pos.y)) };
                  }}
                  onDragMove={(e) => {
                    const node = e.target;
                    if (vertical) {
                      const nx = snap((node.x() + 4 - ox) / SCALE);
                      update(setPos(plan.root, h.id, (nx - h.rect.x) / h.rect.w));
                    } else {
                      const ny = snap((node.y() + 4 - oy) / SCALE);
                      update(setPos(plan.root, h.id, (ny - h.rect.y) / h.rect.h));
                    }
                  }}
                />
              );
            })}
            {/* Envelope resize: right + bottom edges */}
            <Rect x={X(plan.footprint.x + plan.footprint.w) - 4} y={Y(plan.footprint.y)} width={8} height={plan.footprint.h * SCALE} fill="#2a2720" opacity={0.001} draggable
              onMouseEnter={(e) => { const st = e.target.getStage(); if (st) st.container().style.cursor = "ew-resize"; }}
              onMouseLeave={(e) => { const st = e.target.getStage(); if (st) st.container().style.cursor = "default"; }}
              dragBoundFunc={(pos) => ({ x: Math.max(X(plan.footprint.x + 3), pos.x), y: Y(plan.footprint.y) })}
              onDragMove={(e) => { const nw = snap((e.target.x() + 4 - ox) / SCALE - plan.footprint.x); onPlanChange({ ...plan, footprint: { ...plan.footprint, w: Math.max(3, nw) } }); }} />
            <Rect x={X(plan.footprint.x)} y={Y(plan.footprint.y + plan.footprint.h) - 4} width={plan.footprint.w * SCALE} height={8} fill="#2a2720" opacity={0.001} draggable
              onMouseEnter={(e) => { const st = e.target.getStage(); if (st) st.container().style.cursor = "ns-resize"; }}
              onMouseLeave={(e) => { const st = e.target.getStage(); if (st) st.container().style.cursor = "default"; }}
              dragBoundFunc={(pos) => ({ x: X(plan.footprint.x), y: Math.max(Y(plan.footprint.y + 3), pos.y) })}
              onDragMove={(e) => { const nh = snap((e.target.y() + 4 - oy) / SCALE - plan.footprint.y); onPlanChange({ ...plan, footprint: { ...plan.footprint, h: Math.max(3, nh) } }); }} />
          </Layer>
        </Stage>
      </div>

      {/* Side panel */}
      <div className="flex w-full shrink-0 flex-col gap-3 lg:w-64">
        {selectedRoom ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <p className="text-sm font-medium">Seçili oda</p>
            <label className="flex flex-col gap-1 text-xs text-muted">Ad
              <input value={selectedRoom.label} onChange={(e) => update(patchLeaf(plan.root, selLeaf!, { label: e.target.value }))}
                className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none" />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted">Tür
              <select value={selectedRoom.type} onChange={(e) => { const type = e.target.value as RoomType; update(patchLeaf(plan.root, selLeaf!, { type, label: ROOM_LABELS[type] })); }}
                className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none">
                {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{ROOM_LABELS[t]}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => splitRoom("v")} className="rounded-lg border border-border px-2 py-1.5 text-xs transition hover:border-accent">Dikey böl</button>
              <button type="button" onClick={() => splitRoom("h")} className="rounded-lg border border-border px-2 py-1.5 text-xs transition hover:border-accent">Yatay böl</button>
            </div>
            <button type="button" onClick={addDoor} className="rounded-lg border border-accent px-3 py-1.5 text-xs text-accent transition hover:bg-accent/5">+ Kapı ekle</button>
            <button type="button" onClick={deleteRoom} className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-600 transition hover:bg-rose-500/10">Odayı sil (komşuyla birleştir)</button>
          </div>
        ) : selectedDoor ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <p className="text-sm font-medium">Seçili kapı</p>
            <button type="button" onClick={() => setDoors(plan.doors.map((d) => d.id === selDoor ? { ...d, swing: (d.swing * -1) as 1 | -1 } : d))}
              className="rounded-lg border border-border px-3 py-1.5 text-xs transition hover:border-accent">Yönü çevir</button>
            <label className="flex flex-col gap-1 text-xs text-muted">Konum
              <input type="range" min={0.1} max={0.9} step={0.05} value={selectedDoor.offset}
                onChange={(e) => setDoors(plan.doors.map((d) => d.id === selDoor ? { ...d, offset: +e.target.value } : d))} />
            </label>
            <button type="button" onClick={() => { setDoors(plan.doors.filter((d) => d.id !== selDoor)); setSelDoor(null); }}
              className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-600 transition hover:bg-rose-500/10">Kapıyı sil</button>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted">
            <b className="text-foreground">Duvarı sürükle</b> → iki oda birlikte değişir, arada boşluk olmaz.
            Odaya tıkla → adını/türünü değiştir, böl, kapı ekle. Kapıya tıkla → yönünü çevir, konumunu kaydır.
            Sağ/alt kenardan dış hattı boyutlandır.
          </p>
        )}
      </div>
    </div>
  );
}
