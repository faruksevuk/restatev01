"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Loader2, Move3d } from "lucide-react";
import { track } from "@/lib/analytics";

const SplatViewer = dynamic(
  () => import("@emlak/viewer/splat-viewer").then((m) => m.SplatViewer),
  { ssr: false, loading: () => <ViewerSkeleton /> },
);

function ViewerSkeleton() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-surface-2">
      <Loader2 className="h-6 w-6 animate-spin text-accent" />
    </div>
  );
}

/**
 * FR-4/FR-5 hero. Renders the walkable 3D tour when a passing splat exists; on
 * any viewer/GPU error it swaps to the photo fallback so the page never breaks.
 */
export function TourHero({
  tourUrl,
  image,
  propertyId,
  title,
  fill = false,
}: {
  tourUrl: string | null;
  image: string | null;
  propertyId: string;
  title: string;
  fill?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const onReady = useCallback(() => {
    setReady(true);
    track("tour_open", propertyId);
  }, [propertyId]);
  const onError = useCallback(() => setFailed(true), []);

  const showViewer = tourUrl && !failed;

  return (
    <div
      className={
        fill
          ? "relative h-full w-full overflow-hidden bg-surface-2"
          : "relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-card"
      }
    >
      {showViewer ? (
        <>
          <SplatViewer src={tourUrl} onReady={onReady} onError={onError} />
          <div className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-2.5 py-1 backdrop-blur">
            <Move3d className="h-3.5 w-3.5 text-accent-dim" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              3B Tur · gezinmek için sürükle
            </span>
          </div>
          {!ready ? <ViewerSkeleton /> : null}
        </>
      ) : image ? (
        <>
          <Image
            src={image}
            alt={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
          <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/40 px-2.5 py-1 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-strong" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              Fotoğraf
            </span>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 grid place-items-center text-sm text-faint">
          Bu ilan için görsel hazırlanıyor.
        </div>
      )}
    </div>
  );
}
