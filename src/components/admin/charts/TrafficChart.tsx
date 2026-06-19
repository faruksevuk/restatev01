"use client";

import { useRef, useState } from "react";
import type { DayPoint } from "@/lib/analytics";

const W = 800;
const H = 240;
const PAD_T = 18;
const PAD_B = 30;
const PAD_X = 10;

export function TrafficChart({ series }: { series: DayPoint[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const n = series.length;
  const maxViews = Math.max(...series.map((s) => s.views), 1);
  const maxVis = Math.max(...series.map((s) => s.visitors), 1);
  const baseline = H - PAD_B;
  const innerW = W - PAD_X * 2;

  const x = (i: number) => PAD_X + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const yViews = (v: number) => PAD_T + (1 - v / maxViews) * (baseline - PAD_T);
  const yVis = (v: number) => PAD_T + (1 - v / maxVis) * (baseline - PAD_T);

  const viewsLine = series
    .map((s, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${yViews(s.views).toFixed(1)}`)
    .join(" ");
  const visLine = series
    .map((s, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${yVis(s.visitors).toFixed(1)}`)
    .join(" ");
  const area = `M ${x(0).toFixed(1)} ${baseline} ${series
    .map((s, i) => `L ${x(i).toFixed(1)} ${yViews(s.views).toFixed(1)}`)
    .join(" ")} L ${x(n - 1).toFixed(1)} ${baseline} Z`;

  function onMove(e: React.MouseEvent) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const frac = (e.clientX - rect.left) / rect.width;
    setHover(Math.max(0, Math.min(n - 1, Math.round(frac * (n - 1)))));
  }

  const gridY = [0.25, 0.5, 0.75, 1].map((f) => PAD_T + (1 - f) * (baseline - PAD_T));
  const labelEvery = Math.ceil(n / 6);

  return (
    <div>
      <div className="mb-3 flex items-center gap-5 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-3 rounded-full bg-accent" /> Page views
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-3 rounded-full bg-foreground/40" /> Visitors
        </span>
      </div>
      <div ref={wrapRef} className="relative" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Traffic over the last 30 days">
          <defs>
            <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {gridY.map((gy, i) => (
            <line key={i} x1={PAD_X} y1={gy} x2={W - PAD_X} y2={gy} stroke="var(--border)" strokeWidth="1" />
          ))}
          <path d={area} fill="url(#trafficFill)" />
          <path d={viewsLine} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          <path d={visLine} fill="none" stroke="var(--foreground)" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 3" strokeLinejoin="round" />
          {series.map((s, i) =>
            i % labelEvery === 0 ? (
              <text key={i} x={x(i)} y={H - 8} textAnchor="middle" className="fill-[var(--muted)]" style={{ fontSize: 11 }}>
                {s.label}
              </text>
            ) : null,
          )}
          {hover !== null && (
            <g>
              <line x1={x(hover)} y1={PAD_T} x2={x(hover)} y2={baseline} stroke="var(--accent)" strokeWidth="1" strokeOpacity="0.4" />
              <circle cx={x(hover)} cy={yViews(series[hover].views)} r="4" fill="var(--accent)" />
              <circle cx={x(hover)} cy={yVis(series[hover].visitors)} r="3.5" fill="var(--foreground)" fillOpacity="0.55" />
            </g>
          )}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-sm"
            style={{ left: `${(hover / Math.max(n - 1, 1)) * 100}%` }}
          >
            <p className="font-medium">{series[hover].label}</p>
            <p className="mt-0.5 text-accent">{series[hover].views.toLocaleString()} views</p>
            <p className="text-muted">{series[hover].visitors.toLocaleString()} visitors</p>
          </div>
        )}
      </div>
    </div>
  );
}
