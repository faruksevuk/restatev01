"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Stage, Layer, Rect, Text, Line, Path, Group, Transformer } from "react-konva";
import type Konva from "konva";
import { planBounds } from "@/lib/floorplan/generate";
import { deriveDoors } from "@/lib/floorplan/doors";
import {
  ROOM_LABELS,
  ROOM_ZONE,
  ZONE_FILL,
  isCirculation,
  type FloorPlan,
  type Rect as MRect,
  type Room,
  type RoomType,
} from "@/lib/floorplan/types";

const SCALE = 46;
const GRID = 0.25;
const CIRC = "#efeadf";
const snap = (m: number) => Math.round(m / GRID) * GRID;

const TYPE_OPTIONS: RoomType[] = [
  "salon", "ebeveyn", "yatak", "cocuk", "mutfak",
  "banyo", "ebeveyn_banyo", "wc", "antre", "koridor", "balkon",
];

function footprintOf(regions: MRect[]): MRect {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of regions) {
    minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

type Mode = "rooms" | "shell";

export function FloorplanEditor({
  plan,
  onPlanChange,
}: {
  plan: FloorPlan;
  onPlanChange: (p: FloorPlan) => void;
}) {
  const [mode, setMode] = useState<Mode>("rooms");
  const [selRoom, setSelRoom] = useState<string | null>(null);
  const [selRegion, setSelRegion] = useState<number | null>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const roomNodes = useRef<Map<string, Konva.Rect>>(new Map());
  const regionNodes = useRef<Map<number, Konva.Rect>>(new Map());
  const nextId = useRef(1);

  const b = useMemo(() => planBounds(plan), [plan]);
  const pad = 1.3;
  const stageW = Math.round((b.w + pad * 2) * SCALE);
  const stageH = Math.round((b.h + pad * 2) * SCALE);
  const ox = (-b.minX + pad) * SCALE;
  const oy = (-b.minY + pad) * SCALE;
  const X = (x: number) => ox + x * SCALE;
  const Y = (y: number) => oy + y * SCALE;

  const selected = plan.rooms.find((r) => r.id === selRoom) ?? null;

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    let node: Konva.Rect | undefined | null = null;
    if (mode === "rooms" && selRoom) node = roomNodes.current.get(selRoom);
    if (mode === "shell" && selRegion != null) node = regionNodes.current.get(selRegion);
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [mode, selRoom, selRegion, plan]);

  const patchRoom = (id: string, patch: Partial<Room>) =>
    onPlanChange({ ...plan, rooms: plan.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) });

  const deleteRoom = (id: string) => {
    roomNodes.current.delete(id);
    onPlanChange({ ...plan, rooms: plan.rooms.filter((r) => r.id !== id) });
    setSelRoom(null);
  };

  const addRoom = () => {
    const id = `new-${nextId.current++}`;
    onPlanChange({
      ...plan,
      rooms: [...plan.rooms, {
        id, type: "yatak", label: ROOM_LABELS.yatak,
        x: snap(b.minX + b.w / 2 - 1.5), y: snap(b.minY + b.h / 2 - 1.5), w: 3, h: 3,
      }],
    });
    setMode("rooms");
    setSelRoom(id);
  };

  const patchRegion = (i: number, r: MRect) => {
    const regions = plan.regions.map((rg, idx) => (idx === i ? r : rg));
    onPlanChange({ ...plan, regions, footprint: footprintOf(regions) });
  };

  // Grid.
  const gridLines: ReactNode[] = [];
  for (let gx = Math.floor(b.minX); gx <= Math.ceil(b.maxX); gx++)
    gridLines.push(<Line key={`gx${gx}`} points={[X(gx), Y(b.minY), X(gx), Y(b.maxY)]} stroke="#e4ddcf" strokeWidth={1} />);
  for (let gy = Math.floor(b.minY); gy <= Math.ceil(b.maxY); gy++)
    gridLines.push(<Line key={`gy${gy}`} points={[X(b.minX), Y(gy), X(b.maxX), Y(gy)]} stroke="#e4ddcf" strokeWidth={1} />);

  // Doors (derived, non-interactive).
  const doorShapes: ReactNode[] = [];
  deriveDoors(plan).forEach((d, i) => {
    const w = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
    const tipX = d.x1 + d.nx * w;
    const tipY = d.y1 + d.ny * w;
    const sweep = d.nx * (d.y2 - d.y1) - d.ny * (d.x2 - d.x1) > 0 ? 1 : 0;
    const col = d.kind === "entry" ? "#1f4a44" : "#6c6557";
    doorShapes.push(
      <Line key={`dc${i}`} points={[X(d.x1), Y(d.y1), X(d.x2), Y(d.y2)]} stroke="#faf7f0" strokeWidth={d.kind === "entry" ? 7 : 6} listening={false} />,
      <Line key={`dl${i}`} points={[X(d.x1), Y(d.y1), X(tipX), Y(tipY)]} stroke={col} strokeWidth={d.kind === "entry" ? 2 : 1.3} listening={false} />,
      <Path key={`da${i}`} data={`M ${X(tipX)} ${Y(tipY)} A ${w * SCALE} ${w * SCALE} 0 0 ${sweep} ${X(d.x2)} ${Y(d.y2)}`} stroke={col} strokeWidth={1} opacity={0.55} listening={false} />,
    );
  });

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      <div className="flex flex-col gap-3">
        <div className="inline-flex self-start rounded-lg border border-border bg-card p-0.5 text-sm">
          {(["rooms", "shell"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setSelRoom(null); setSelRegion(null); }}
              className={`rounded-md px-3 py-1.5 transition ${mode === m ? "bg-accent text-background" : "text-muted hover:text-accent"}`}
            >
              {m === "rooms" ? "Odalar" : "Dış hat"}
            </button>
          ))}
        </div>

        <div className="overflow-auto rounded-2xl border border-border bg-[#faf7f0]">
          <Stage
            width={stageW}
            height={stageH}
            onMouseDown={(e) => { if (e.target === e.target.getStage()) { setSelRoom(null); setSelRegion(null); } }}
          >
            <Layer listening={false}>{gridLines}</Layer>

            {/* Rooms */}
            <Layer listening={mode === "rooms"}>
              {plan.rooms.map((r) => {
                const area = (r.w * r.h).toFixed(1).replace(".", ",");
                const showName = r.w * SCALE > 60 && r.h * SCALE > 40;
                const fill = r.type === "balkon" ? "#f2efe6" : isCirculation(r.type) ? CIRC : ZONE_FILL[ROOM_ZONE[r.type]];
                return (
                  <Group key={r.id}>
                    <Rect
                      ref={(node) => { if (node) roomNodes.current.set(r.id, node); }}
                      x={X(r.x)} y={Y(r.y)} width={r.w * SCALE} height={r.h * SCALE}
                      fill={fill}
                      stroke={r.id === selRoom ? "#1f4a44" : "#4a453a"}
                      strokeWidth={r.id === selRoom ? 2.5 : 1.6}
                      dash={r.type === "balkon" ? [6, 4] : undefined}
                      draggable={mode === "rooms"}
                      onClick={() => setSelRoom(r.id)}
                      onTap={() => setSelRoom(r.id)}
                      onDragEnd={(e) => {
                        const nx = snap((e.target.x() - ox) / SCALE);
                        const ny = snap((e.target.y() - oy) / SCALE);
                        e.target.x(X(nx)); e.target.y(Y(ny));
                        patchRoom(r.id, { x: nx, y: ny });
                      }}
                      onTransformEnd={(e) => {
                        const node = e.target as Konva.Rect;
                        const nw = Math.max(GRID, snap((node.width() * node.scaleX()) / SCALE));
                        const nh = Math.max(GRID, snap((node.height() * node.scaleY()) / SCALE));
                        const nx = snap((node.x() - ox) / SCALE);
                        const ny = snap((node.y() - oy) / SCALE);
                        node.scaleX(1); node.scaleY(1);
                        patchRoom(r.id, { x: nx, y: ny, w: nw, h: nh });
                      }}
                    />
                    <Text
                      x={X(r.x)} y={Y(r.y) + (r.h * SCALE) / 2 - (showName ? 15 : 6)} width={r.w * SCALE}
                      align="center" listening={false}
                      text={showName ? `${r.label}\n${area} m²` : `${area} m²`}
                      fontSize={showName ? 12 : 10} fontStyle={showName ? "600" : "normal"}
                      fill={showName ? "#1f1d18" : "#6c6557"} lineHeight={1.35}
                    />
                  </Group>
                );
              })}
            </Layer>

            {/* Envelope (regions) */}
            <Layer listening={mode === "shell"}>
              {plan.regions.map((rg, i) => (
                <Rect
                  key={`rg${i}`}
                  ref={(node) => { if (node) regionNodes.current.set(i, node); }}
                  x={X(rg.x)} y={Y(rg.y)} width={rg.w * SCALE} height={rg.h * SCALE}
                  stroke={mode === "shell" && selRegion === i ? "#1f4a44" : "#2a2720"}
                  strokeWidth={4.5}
                  dash={mode === "shell" ? [10, 6] : undefined}
                  draggable={mode === "shell"}
                  onClick={() => setSelRegion(i)}
                  onTap={() => setSelRegion(i)}
                  onDragEnd={(e) => {
                    const nx = snap((e.target.x() - ox) / SCALE);
                    const ny = snap((e.target.y() - oy) / SCALE);
                    e.target.x(X(nx)); e.target.y(Y(ny));
                    patchRegion(i, { ...rg, x: nx, y: ny });
                  }}
                  onTransformEnd={(e) => {
                    const node = e.target as Konva.Rect;
                    const nw = Math.max(1, snap((node.width() * node.scaleX()) / SCALE));
                    const nh = Math.max(1, snap((node.height() * node.scaleY()) / SCALE));
                    const nx = snap((node.x() - ox) / SCALE);
                    const ny = snap((node.y() - oy) / SCALE);
                    node.scaleX(1); node.scaleY(1);
                    patchRegion(i, { x: nx, y: ny, w: nw, h: nh });
                  }}
                />
              ))}
            </Layer>

            {/* Doors */}
            <Layer listening={false}>{doorShapes}</Layer>

            <Layer>
              <Transformer
                ref={trRef}
                rotateEnabled={false} keepRatio={false} flipEnabled={false} anchorSize={9}
                borderStroke="#1f4a44" anchorStroke="#1f4a44"
                boundBoxFunc={(oldB, newB) => (newB.width < GRID * SCALE || newB.height < GRID * SCALE ? oldB : newB)}
              />
            </Layer>
          </Stage>
        </div>
      </div>

      {/* Side panel */}
      <div className="flex w-full shrink-0 flex-col gap-3 lg:w-64">
        {mode === "rooms" ? (
          <>
            <button type="button" onClick={addRoom} className="rounded-lg border border-accent px-3 py-2 text-sm font-medium text-accent transition hover:bg-accent/5">
              + Oda ekle
            </button>
            {selected ? (
              <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
                <p className="text-sm font-medium">Seçili oda</p>
                <label className="flex flex-col gap-1 text-xs text-muted">
                  Ad
                  <input value={selected.label} onChange={(e) => patchRoom(selected.id, { label: e.target.value })}
                    className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none" />
                </label>
                <label className="flex flex-col gap-1 text-xs text-muted">
                  Tür
                  <select value={selected.type} onChange={(e) => { const type = e.target.value as RoomType; patchRoom(selected.id, { type, label: ROOM_LABELS[type] }); }}
                    className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none">
                    {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{ROOM_LABELS[t]}</option>)}
                  </select>
                </label>
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Alan</span>
                  <span className="text-foreground">{(selected.w * selected.h).toFixed(1).replace(".", ",")} m²</span>
                </div>
                <button type="button" onClick={() => deleteRoom(selected.id)}
                  className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-600 transition hover:bg-rose-500/10">
                  Odayı sil
                </button>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted">
                Odayı seç, köşelerden boyutlandır, sürükleyerek taşı (25 cm ızgara). Kapılar ve koridor otomatik güncellenir.
              </p>
            )}
          </>
        ) : (
          <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted">
            <b className="text-foreground">Dış hat modu.</b> Binanın dış sınırını seç, köşelerden boyutlandır ya da sürükle — L’nin kollarını, genel ölçüleri buradan değiştir. Odalar sabit kalır; sonra Odalar moduna geçip yerleşimi düzelt.
          </p>
        )}
      </div>
    </div>
  );
}
