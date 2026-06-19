"use client";

import { useState } from "react";
import { SplatTour } from "./SplatTour.client";

// Poster + play button; mounts the heavy 3DGS viewer only after an explicit tap.
export function TourLauncher({
  url,
  title,
  cta,
  sample,
  loadingLabel,
  errorLabel,
}: {
  url: string;
  title: string;
  cta: string;
  sample: string;
  loadingLabel: string;
  errorLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-2xl">{title}</h2>
        <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs text-accent">
          {sample}
        </span>
      </div>
      <div className="mt-3 aspect-video overflow-hidden rounded-2xl border border-border bg-card">
        {open ? (
          <SplatTour url={url} loadingLabel={loadingLabel} errorLabel={errorLabel} />
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group flex h-full w-full flex-col items-center justify-center gap-3 transition hover:bg-card/60"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-xl text-background transition group-hover:scale-105">
              ▶
            </span>
            <span className="text-sm text-muted">{cta}</span>
          </button>
        )}
      </div>
    </div>
  );
}
