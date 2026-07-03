"use client";

import { useCallback, useState } from "react";
import { SplatViewer } from "./SplatViewer.client";

// Poster + play button; mounts the heavy PlayCanvas 3DGS viewer only after an
// explicit tap. On a viewer/GPU error it swaps back to the cover photo so the
// section never shows a broken tour.
export function TourLauncher({
  url,
  poster,
  title,
  cta,
  sample,
  dragLabel,
  loadingLabel,
  errorLabel,
}: {
  url: string;
  poster?: string | null;
  title: string;
  cta: string;
  sample: string;
  dragLabel: string;
  loadingLabel: string;
  errorLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-2xl">{title}</h2>
        <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs text-accent">
          {sample}
        </span>
      </div>
      <div className="relative mt-3 aspect-video overflow-hidden rounded-2xl border border-border bg-[#111214]">
        {open && !failed ? (
          <>
            <SplatViewer src={url} onReady={onReady} onError={onError} className="h-full w-full" />
            {ready ? (
              <div className="pointer-events-none absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-background/25 bg-foreground/45 px-2.5 py-1 backdrop-blur">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-background">
                  {dragLabel}
                </span>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-background/80">
                {loadingLabel}
              </div>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setReady(false);
              setOpen(true);
            }}
            className="group relative flex h-full w-full items-center justify-center"
          >
            {poster ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={poster}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-55 transition group-hover:opacity-70"
              />
            ) : null}
            <span className="relative z-10 flex flex-col items-center gap-3">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-xl text-background shadow-lg transition group-hover:scale-105">
                ▶
              </span>
              <span className="text-sm font-medium text-background drop-shadow">
                {failed ? errorLabel : cta}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
