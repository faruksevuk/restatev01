"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Camera, Check, ImageUp, Loader2, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { cn } from "@emlak/ui/cn";
import { uploadWithProgress, type UploadProgress } from "@/lib/upload-with-progress";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CaptureGuide } from "./capture-guide";
import { VideoReview } from "./video-review";
import { JobStatus, type Job } from "../job-status";

const ACCEPT = "video/mp4,video/quicktime,video/webm";
const isActive = (s: Job["state"]) => s !== "ready" && s !== "failed";

type Step = "guide" | "review" | "uploading" | "status";

const STEPS = ["Rehber", "Önizleme", "Yükle"] as const;
const stepIndex = (s: Step) => (s === "guide" ? 0 : s === "review" ? 1 : 2);

/** Small animated pill indicator: Rehber → Önizleme → Yükle. */
function StepIndicator({ current }: { current: number }) {
  const reduced = useReducedMotion();
  return (
    <ol aria-label="Adımlar" className="flex flex-wrap items-center gap-1.5">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-1.5">
            {i > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "h-px w-3 transition-colors duration-300 motion-reduce:transition-none sm:w-5",
                  done || active ? "bg-accent" : "bg-line",
                )}
              />
            ) : null}
            <span
              aria-current={active ? "step" : undefined}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors duration-300 motion-reduce:transition-none",
                done && "bg-lime-50 text-lime-700",
                active && "text-lime-800",
                !done && !active && "bg-surface-2 text-faint",
              )}
            >
              {active ? (
                reduced ? (
                  <span aria-hidden className="absolute inset-0 rounded-full bg-lime-100 ring-1 ring-accent/50" />
                ) : (
                  <motion.span
                    aria-hidden
                    layoutId="capture-step-pill"
                    className="absolute inset-0 rounded-full bg-lime-100 ring-1 ring-accent/50"
                    transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
                  />
                )
              ) : null}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {done ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <span
                    aria-hidden
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      active
                        ? "bg-accent-strong animate-pulse motion-reduce:animate-none"
                        : "bg-line",
                    )}
                  />
                )}
                {label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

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

  function pick(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    setFile(f);
    setStep("review");
    if (cameraRef.current) cameraRef.current.value = "";
    if (galleryRef.current) galleryRef.current.value = "";
  }

  async function upload() {
    if (!file) return;
    setStep("uploading");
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
      toast.success("Sıraya alındı");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") {
        setStep("review"); // cancelled — keep the file for a retry
      } else {
        toast.error(e instanceof Error ? e.message : "Yükleme başarısız");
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Bu ilan için çekim:{" "}
          <span className="font-medium text-ink">{propertyTitle}</span>
        </p>
        <StepIndicator current={stepIndex(step)} />
      </div>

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
        <VideoReview
          file={file}
          onConfirm={upload}
          onRetake={() => {
            setFile(null);
            setStep("guide");
          }}
        />
      ) : null}

      {step === "uploading" ? (
        <Card className="gap-3 rounded-2xl p-6 shadow-card">
          <div className="flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-2 text-ink">
              <Loader2 className="h-4 w-4 animate-spin text-lime-600 motion-reduce:animate-none" />
              Video yükleniyor…
            </span>
            <span className="tabular-nums font-medium text-ink">{pctNum}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-lime-50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-strong to-accent transition-[width] duration-200 motion-reduce:transition-none"
              style={{ width: `${pctNum}%` }}
            />
          </div>
          <div className="flex items-center justify-between">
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
              className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-danger"
            >
              <X className="h-3.5 w-3.5" /> İptal
            </button>
          </div>
        </Card>
      ) : null}

      {step === "status" ? (
        <div className="space-y-4">
          <JobStatus propertyId={propertyId} initialJob={job} slug={slug} />
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" size="md">
              <Link href={`/properties/${propertyId}`}>İlana git</Link>
            </Button>
            <Button asChild variant="ghost" size="md">
              <Link href="/capture">Yeni çekim</Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
