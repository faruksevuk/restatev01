"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Stage, Layer, Rect, Text, Line, Group, Transformer } from "react-konva";
import type Konva from "konva";
import { planBounds } from "@/lib/floorplan/generate";
import {
  ROOM_LABELS,
  ROOM_ZONE,
  ZONE_FILL,
  type FloorPlan,
  type Room,
  type RoomType,
} from "@/lib/floorplan/types";

const SCALE = 46; // px per metre
const GRID = 0.25; // metres
const snap = (m: number) => Math.round(m / GRID) * GRID;

const TYPE_OPTIONS: RoomType[] = [
  "salon",
  "ebeveyn",
  "yatak",
  "cocuk",
  "mutfak",
  "banyo",
  "ebeveyn_banyo",
  "wc",
  "antre",
  "koridor",
  "balkon",
];

export function FloorplanEditor({
  plan,
  onPlanChange,
}: {
  plan: FloorPlan;
  onPlanChange: (p: FloorPlan) => void;
}) {
  const [selId, setSelId] = useState<string | null>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const nodes = useRef<Map<string, Konva.Rect>>(new Map());
  const nextId = useRef(1);

  const b = useMemo(() => planBounds(plan), [plan]);
  const pad = 1.3;
  const stageW = Math.round((b.w + pad * 2) * SCALE);
  const stageH = Math.round((b.h + pad * 2) * SCALE);
  const ox = (-b.minX + pad) * SCALE;
  const oy = (-b.minY + pad) * SCALE;

  const selected = plan.rooms.find((r) => r.id === selId) ?? null;

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = selId ? nodes.current.get(selId) : null;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selId, plan]);

  const patchRoom = (id: string, patch: Partial<Room>) =>
    onPlanChange({
      ...plan,
      rooms: plan.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });

  const deleteRoom = (id: string) => {
    nodes.current.delete(id);
    onPlanChange({ ...plan, rooms: plan.rooms.filter((r) => r.id !== id) });
    setSelId(null);
  };

  const addRoom = () => {
    const id = `new-${nextId.current++}`;
    const nr: Room = {
      id,
      type: "yatak",
      label: ROOM_LABELS.yatak,
      x: snap(b.minX + b.w / 2 - 1.5),
      y: snap(b.minY + b.h / 2 - 1.5),
      w: 3,
      h: 3,
    };
    onPlanChange({ ...plan, rooms: [...plan.rooms, nr] });
    setSelId(id);
  };

  // Grid lines (every metre) across the footprint area.
  const gridLines: ReactNode[] = [];
  for (let gx = Math.floor(b.minX); gx <= Math.ceil(b.maxX); gx++) {
    gridLines.push(
      <Line
        key={`gx${gx}`}
        points={[ox + gx * SCALE, oy + b.minY * SCALE, ox + gx * SCALE, oy + b.maxY * SCALE]}
        stroke="#e4ddcf"
        strokeWidth={1}
      />,
    );
  }
  for (let gy = Math.floor(b.minY); gy <= Math.ceil(b.maxY); gy++) {
    gridLines.push(
      <Line
        key={`gy${gy}`}
        points={[ox + b.minX * SCALE, oy + gy * SCALE, ox + b.maxX * SCALE, oy + gy * SCALE]}
        stroke="#e4ddcf"
        strokeWidth={1}
      />,
    );
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      <div className="overflow-auto rounded-2xl border border-border bg-[#faf7f0]">
        <Stage
          width={stageW}
          height={stageH}
          onMouseDown={(e) => {
            if (e.target === e.target.getStage()) setSelId(null);
          }}
        >
          <Layer listening={false}>
            {gridLines}
            {plan.regions.map((rg, i) => (
              <Rect
                key={`rg${i}`}
                x={ox + rg.x * SCALE}
                y={oy + rg.y * SCALE}
                width={rg.w * SCALE}
                height={rg.h * SCALE}
                stroke="#2a2720"
                strokeWidth={4.5}
              />
            ))}
          </Layer>
          <Layer>
            {plan.rooms.map((r) => {
              const area = (r.w * r.h).toFixed(1).replace(".", ",");
              const showName = r.w * SCALE > 60 && r.h * SCALE > 40;
              return (
                <Group key={r.id}>
                  <Rect
                    ref={(node) => {
                      if (node) nodes.current.set(r.id, node);
                    }}
                    x={ox + r.x * SCALE}
                    y={oy + r.y * SCALE}
                    width={r.w * SCALE}
                    height={r.h * SCALE}
                    fill={r.type === "balkon" ? "#f2efe6" : ZONE_FILL[ROOM_ZONE[r.type]]}
                    stroke={r.id === selId ? "#1f4a44" : "#4a453a"}
                    strokeWidth={r.id === selId ? 2.5 : 1.6}
                    dash={r.type === "balkon" ? [6, 4] : undefined}
                    draggable
                    onClick={() => setSelId(r.id)}
                    onTap={() => setSelId(r.id)}
                    onDragEnd={(e) => {
                      const nx = snap((e.target.x() - ox) / SCALE);
                      const ny = snap((e.target.y() - oy) / SCALE);
                      e.target.x(ox + nx * SCALE);
                      e.target.y(oy + ny * SCALE);
                      patchRoom(r.id, { x: nx, y: ny });
                    }}
                    onTransformEnd={(e) => {
                      const node = e.target as Konva.Rect;
                      const nw = Math.max(GRID, snap((node.width() * node.scaleX()) / SCALE));
                      const nh = Math.max(GRID, snap((node.height() * node.scaleY()) / SCALE));
                      const nx = snap((node.x() - ox) / SCALE);
                      const ny = snap((node.y() - oy) / SCALE);
                      node.scaleX(1);
                      node.scaleY(1);
                      patchRoom(r.id, { x: nx, y: ny, w: nw, h: nh });
                    }}
                  />
                  <Text
                    x={ox + r.x * SCALE}
                    y={oy + r.y * SCALE + (r.h * SCALE) / 2 - (showName ? 15 : 6)}
                    width={r.w * SCALE}
                    align="center"
                    listening={false}
                    text={showName ? `${r.label}\n${area} m²` : `${area} m²`}
                    fontSize={showName ? 12 : 10}
                    fontStyle={showName ? "600" : "normal"}
                    fill={showName ? "#1f1d18" : "#6c6557"}
                    lineHeight={1.35}
                  />
                </Group>
              );
            })}
            <Transformer
              ref={trRef}
              rotateEnabled={false}
              keepRatio={false}
              flipEnabled={false}
              anchorSize={9}
              borderStroke="#1f4a44"
              anchorStroke="#1f4a44"
              boundBoxFunc={(oldBox, newBox) =>
                newBox.width < GRID * SCALE || newBox.height < GRID * SCALE ? oldBox : newBox
              }
            />
          </Layer>
        </Stage>
      </div>

      {/* Side panel */}
      <div className="flex w-full shrink-0 flex-col gap-3 lg:w-64">
        <button
          type="button"
          onClick={addRoom}
          className="rounded-lg border border-accent px-3 py-2 text-sm font-medium text-accent transition hover:bg-accent/5"
        >
          + Oda ekle
        </button>
        {selected ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <p className="text-sm font-medium">Seçili oda</p>
            <label className="flex flex-col gap-1 text-xs text-muted">
              Ad
              <input
                value={selected.label}
                onChange={(e) => patchRoom(selected.id, { label: e.target.value })}
                className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted">
              Tür
              <select
                value={selected.type}
                onChange={(e) => {
                  const type = e.target.value as RoomType;
                  patchRoom(selected.id, { type, label: ROOM_LABELS[type] });
                }}
                className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none"
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>{ROOM_LABELS[t]}</option>
                ))}
              </select>
            </label>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Alan</span>
              <span className="text-foreground">
                {(selected.w * selected.h).toFixed(1).replace(".", ",")} m²
              </span>
            </div>
            <button
              type="button"
              onClick={() => deleteRoom(selected.id)}
              className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-600 transition hover:bg-rose-500/10"
            >
              Odayı sil
            </button>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted">
            Bir odayı seçmek için tıkla; köşelerden boyutlandır, sürükleyerek taşı.
            Değişiklikler ızgaraya (25 cm) oturur.
          </p>
        )}
      </div>
    </div>
  );
}
