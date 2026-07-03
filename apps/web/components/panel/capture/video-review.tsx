"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Info, RotateCcw, Upload } from "lucide-react";
import { validateCaptureVideo } from "@emlak/schemas";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function fmtDuration(sec: number | null): string {
  if (sec == null || !Number.isFinite(sec)) return "—";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
function fmtMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}

/** Review the picked/recorded clip: preview frame, duration/size, soft/hard checks. */
export function VideoReview({
  file,
  onConfirm,
  onRetake,
}: {
  file: File;
  onConfirm: () => void;
  onRetake: () => void;
}) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [durationSec, setDurationSec] = useState<number | null>(null);

  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  const check = validateCaptureVideo({
    durationSec,
    bytes: file.size,
    mimeType: file.type,
  });
  const blocked = check.level === "block";

  return (
    <Card className="gap-4 rounded-2xl p-5 shadow-card">
      <div className="overflow-hidden rounded-xl border border-line bg-dark">
        <video
          ref={videoRef}
          src={url}
          muted
          playsInline
          preload="metadata"
          className="aspect-video w-full bg-black object-contain"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            setDurationSec(Number.isFinite(d) && d > 0 ? d : null);
            // Nudge to a frame so the preview isn't a black poster.
            try {
              e.currentTarget.currentTime = Math.min(0.5, (d || 1) / 2);
            } catch {
              /* seeking not supported — leave first frame */
            }
          }}
        />
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="text-muted">
          Süre:{" "}
          <span className="font-medium tabular-nums text-ink">
            {fmtDuration(durationSec)}
          </span>
        </span>
        <span className="text-muted">
          Boyut:{" "}
          <span className="font-medium tabular-nums text-ink">
            {fmtMB(file.size)}
          </span>
        </span>
      </div>

      {check.messages.map((m) => (
        <div
          key={m}
          className={
            "flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm " +
            (blocked
              ? "bg-danger/10 text-danger"
              : "bg-warning-bg text-warning")
          }
        >
          {blocked ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{m}</span>
        </div>
      ))}

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full sm:w-auto"
          onClick={onRetake}
        >
          <RotateCcw className="h-4 w-4" /> Yeniden çek
        </Button>
        <Button
          type="button"
          size="lg"
          className="w-full flex-1"
          disabled={blocked}
          onClick={onConfirm}
        >
          <Upload className="h-4 w-4" /> Yükle
        </Button>
      </div>
    </Card>
  );
}
