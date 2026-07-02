"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Camera, ImageUp, Loader2, X } from "lucide-react";
import { uploadWithProgress, type UploadProgress } from "@/lib/upload-with-progress";
import { Button } from "@/components/ui/button";
import { CaptureGuide } from "./capture-guide";
import { VideoReview } from "./video-review";
import { JobStatus, type Job } from "../job-status";

const ACCEPT = "video/mp4,video/quicktime,video/webm";
const isActive = (s: Job["state"]) => s !== "ready" && s !== "failed";

type Step = "guide" | "review" | "uploading" | "status";

async function requestWakeLock() {
  try {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> };
    };
    return (await nav.wakeLock?.request("screen")) ?? null;
  } catch {
    return null;
  }
}

export function CaptureWizard({
  propertyId,
  slug,
  propertyTitle,
  initialJob,
}: {
  propertyId: string;
  slug: string;
  propertyTitle: string;
  initialJob: Job | null;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [step, setStep] = useState<Step>(
    initialJob && isActive(initialJob.state) ? "status" : "guide",
  );
  const [file, setFile] = useState<File | null>(null);
  const [job, setJob] = useState<Job | null>(initialJob);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  function pick(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    setFile(f);
    setError(null);
    setStep("review");
    if (cameraRef.current) cameraRef.current.value = "";
    if (galleryRef.current) galleryRef.current.value = "";
  }

  async function upload() {
    if (!file) return;
    setStep("uploading");
    setError(null);
    setProgress({ loaded: 0, total: file.size });
    const controller = new AbortController();
    abortRef.current = controller;
    const lock = await requestWakeLock();
    try {
      const sign = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: propertyId,
          content_type: file.type,
          bucket: "raw-videos",
        }),
      });
      if (!sign.ok) throw new Error("Yükleme başlatılamadı — tekrar dene.");
      const { path, token } = await sign.json();

      await uploadWithProgress({
        bucket: "raw-videos",
        path,
        token,
        file,
        onProgress: setProgress,
        signal: controller.signal,
      });

      const jobRes = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ property_id: propertyId, source_video_path: path }),
        signal: controller.signal,
      });
      if (jobRes.status === 409)
        throw new Error("Bu ilan için zaten işlenen bir video var.");
      if (jobRes.status === 429)
        throw new Error("Saatlik yükleme sınırına ulaştın — biraz sonra tekrar dene.");
      if (!jobRes.ok) throw new Error("İş oluşturulamadı — tekrar dene.");
      const { job: created } = await jobRes.json();
      setJob({ id: created.id, state: created.state, progress: 0, error: null });
      setStep("status");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") {
        setStep("review"); // cancelled — keep the file for a retry
      } else {
        setError(e instanceof Error ? e.message : "Yükleme başarısız");
        setStep("review");
      }
    } finally {
      abortRef.current = null;
      void lock?.release();
    }
  }

  const pctNum =
    progress && progress.total > 0
      ? Math.round((progress.loaded / progress.total) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">
        Bu ilan için çekim:{" "}
        <span className="font-medium text-ink">{propertyTitle}</span>
      </p>

      <input
        ref={cameraRef}
        type="file"
        accept={ACCEPT}
        capture="environment"
        hidden
        onChange={(e) => pick(e.target.files)}
      />
      <input
        ref={galleryRef}
        type="file"
        accept={ACCEPT}
        hidden
        onChange={(e) => pick(e.target.files)}
      />

      {step === "guide" ? (
        <div className="space-y-6">
          <CaptureGuide />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              size="lg"
              className="w-full flex-1"
              onClick={() => cameraRef.current?.click()}
            >
              <Camera className="h-4 w-4" /> Kamerayı aç
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => galleryRef.current?.click()}
            >
              <ImageUp className="h-4 w-4" /> Galeriden seç
            </Button>
          </div>
          {job && isActive(job.state) ? (
            <JobStatus propertyId={propertyId} initialJob={job} slug={slug} />
          ) : null}
        </div>
      ) : null}

      {step === "review" && file ? (
        <>
          {error ? (
            <p className="mb-2 text-sm text-danger">{error}</p>
          ) : null}
          <VideoReview
            file={file}
            onConfirm={upload}
            onRetake={() => {
              setFile(null);
              setError(null);
              setStep("guide");
            }}
          />
        </>
      ) : null}

      {step === "uploading" ? (
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-2 text-ink">
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
              Video yükleniyor…
            </span>
            <span className="tabular-nums text-muted">{pctNum}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-200"
              style={{ width: `${pctNum}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs tabular-nums text-faint">
              {progress
                ? `${(progress.loaded / (1024 * 1024)).toFixed(0)} MB / ${(
                    progress.total /
                    (1024 * 1024)
                  ).toFixed(0)} MB`
                : ""}
            </span>
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-danger"
            >
              <X className="h-3.5 w-3.5" /> İptal
            </button>
          </div>
        </div>
      ) : null}

      {step === "status" ? (
        <div className="space-y-4">
          <JobStatus propertyId={propertyId} initialJob={job} slug={slug} />
          <div className="flex flex-wrap gap-3">
            <Link href={`/properties/${propertyId}`}>
              <Button variant="outline" size="md">
                İlana git
              </Button>
            </Link>
            <Link href="/capture">
              <Button variant="ghost" size="md">
                Yeni çekim
              </Button>
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
