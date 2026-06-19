"use client";

import { useEffect, useState } from "react";

export type GalleryImage = { url: string; label?: string | null };

// Photo gallery with a click-to-enlarge lightbox (keyboard + arrows).
// Optional per-photo labels (Kitchen, Master bedroom, …) show as captions.
export function Gallery({
  images,
  contain = false,
}: {
  images: GalleryImage[];
  contain?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight")
        setOpen((o) => (o === null ? o : (o + 1) % images.length));
      if (e.key === "ArrowLeft")
        setOpen((o) => (o === null ? o : (o - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, images.length]);

  if (images.length === 0) return null;
  /* eslint-disable @next/next/no-img-element */

  // Plain render helper (not a nested component) to avoid remounting on render.
  const labelChip = (text?: string | null) =>
    text ? (
      <span className="pointer-events-none absolute bottom-2 start-2 rounded-full bg-foreground/70 px-2.5 py-1 text-[11px] text-background backdrop-blur-sm">
        {text}
      </span>
    ) : null;

  return (
    <>
      {images.length === 1 ? (
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="relative block w-full cursor-zoom-in overflow-hidden rounded-sm border border-border"
        >
          <img
            src={images[0].url}
            alt={images[0].label ?? ""}
            className={`aspect-[16/10] w-full ${contain ? "bg-card object-contain p-3" : "object-cover"}`}
          />
          {!contain && labelChip(images[0].label)}
        </button>
      ) : (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setOpen(0)}
            className="group relative block cursor-zoom-in overflow-hidden rounded-sm border border-border"
          >
            <img
              src={images[0].url}
              alt={images[0].label ?? ""}
              className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            {labelChip(images[0].label)}
          </button>
          <div className="grid grid-cols-4 gap-3">
            {images.slice(1).map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setOpen(i + 1)}
                className="group relative cursor-zoom-in overflow-hidden rounded-sm border border-border"
              >
                <img
                  src={img.url}
                  alt={img.label ?? ""}
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {img.label && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-foreground/60 px-2 py-1 text-[10px] text-background opacity-0 transition group-hover:opacity-100">
                    {img.label}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {open !== null && (
        <div
          onClick={() => setOpen(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/92 p-4 sm:p-8"
        >
          <img
            src={images[open].url}
            alt={images[open].label ?? ""}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-sm object-contain"
          />
          {images[open].label && (
            <span className="absolute top-5 start-5 rounded-full bg-foreground/60 px-3 py-1.5 text-sm text-background">
              {images[open].label}
            </span>
          )}
          <button
            type="button"
            onClick={() => setOpen(null)}
            className="absolute end-5 top-5 text-2xl text-background/80 transition hover:text-background"
            aria-label="Close"
          >
            ✕
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen((open - 1 + images.length) % images.length);
                }}
                className="absolute start-3 text-5xl text-background/70 transition hover:text-background"
                aria-label="Previous"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen((open + 1) % images.length);
                }}
                className="absolute end-3 text-5xl text-background/70 transition hover:text-background"
                aria-label="Next"
              >
                ›
              </button>
              <span className="absolute bottom-5 text-sm text-background/70">
                {open + 1} / {images.length}
              </span>
            </>
          )}
        </div>
      )}
    </>
  );
}
