"use client";

import { useEffect, useState } from "react";

// Photo gallery with a click-to-enlarge lightbox (keyboard + arrows).
export function Gallery({
  images,
  contain = false,
}: {
  images: string[];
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

  return (
    <>
      {images.length === 1 ? (
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="block w-full cursor-zoom-in overflow-hidden rounded-sm border border-border"
        >
          <img
            src={images[0]}
            alt=""
            className={`aspect-[16/10] w-full ${contain ? "bg-card object-contain p-3" : "object-cover"}`}
          />
        </button>
      ) : (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setOpen(0)}
            className="group block cursor-zoom-in overflow-hidden rounded-sm border border-border"
          >
            <img
              src={images[0]}
              alt=""
              className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </button>
          <div className="grid grid-cols-4 gap-3">
            {images.slice(1).map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setOpen(i + 1)}
                className="group cursor-zoom-in overflow-hidden rounded-sm border border-border"
              >
                <img
                  src={src}
                  alt=""
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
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
            src={images[open]}
            alt=""
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-sm object-contain"
          />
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
