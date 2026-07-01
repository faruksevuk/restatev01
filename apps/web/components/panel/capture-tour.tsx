"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Video,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Camera,
} from "lucide-react";
import { createClient } from "@emlak/db";
import { CopyEmbed } from "./copy-embed";

type JobState =
  | "queued"
  | "extracting"
  | "reconstructing"
  | "training"
  | "optimizing"
  | "qa"
  | "ready"
  | "failed";

type Job = { id: string; state: JobState; progress: number; error: string | null };

const STAGE: Record<JobState, { label: string; pct: number }> = {
  queued: { label: "Sırada bekliyor", pct: 2 },
  extracting: { label: "Kareler çıkarılıyor", pct: 15 },
  reconstructing: { label: "Kamera konumları çözülüyor", pct: 35 },
  training: { label: "3B model eğitiliyor", pct: 65 },
  optimizing: { label: "Optimize ediliyor & sıkıştırılıyor", pct: 88 },
  qa: { label: "Kalite kontrol", pct: 96 },
  ready: { label: "Tur hazır", pct: 100 },
  failed: { label: "İşlem başarısız", pct: 100 },
};

const GUIDE = [
  "Yavaş ve sabit yürü; ani hareketlerden kaçın.",
  "Her alanı üst üste binen açılarla çek (köşeler, zemin, tavan).",
  "Pozlamayı sabitle; ani ışık değişimlerinden kaçın.",
  "Odaların tamamını dolaş; kapalı alan bırakma.",
];

const BUCKET = "raw-videos";
const isActive = (s: JobState) => s !== "ready" && s !== "failed";

export function CaptureTour({
  propertyId,
  slug,
  initialJob,
  hasTour,
  siteUrl,
}: {
  propertyId: string;
  slug: string;
  initialJob: Job | null;
  hasTour: boolean;
  siteUrl: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [job, setJob] = useState<Job | null>(initialJob);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live progress via Supabase Realtime (RLS-scoped to this agent).
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`jobs:${propertyId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "jobs",
          filter: `property_id=eq.${propertyId}`,
        },
        (payload) => {
          const row = payload.new as Job;
          setJob(row);
          if (row.state === "ready") router.refresh();
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [propertyId, router]);

  async function onFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const supabase = createClient();
      const sign = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: propertyId,
          content_type: file.type,
          bucket: BUCKET,
        }),
      });
      if (!sign.ok) throw new Error("Yükleme başlatılamadı");
      const { path, token } = await sign.json();

      const up = await supabase.storage
        .from(BUCKET)
        .uploadToSignedUrl(path, token, file);
      if (up.error) throw new Error(up.error.message);

      const jobRes = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ property_id: propertyId, source_video_path: path }),
      });
      if (!jobRes.ok) throw new Error("İş oluşturulamadı");
      const { job: created } = await jobRes.json();
      setJob({ id: created.id, state: created.state, progress: 0, error: null });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yükleme başarısız");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const active = job && isActive(job.state);
  const failed = job?.state === "failed";
  const ready = hasTour || job?.state === "ready";

  return (
    <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">3B Tur</p>
          <h3 className="font-display text-lg font-semibold text-ink">
            Telefon videosundan 3B tur
          </h3>
        </div>
        {ready ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium text-success">
            <CheckCircle2 className="h-3.5 w-3.5" /> Hazır
          </span>
        ) : null}
      </div>

      {ready ? (
        <div className="mt-4">
          <p className="text-sm text-muted">
            Bu ilanın gezilebilir 3B turu yayında.
          </p>
          <Link href={`/p/${slug}`} target="_blank" className="mt-3 inline-block">
            <span className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ink hover:border-accent/60">
              <ExternalLink className="h-4 w-4 text-accent" /> Turu gör
            </span>
          </Link>
          <CopyEmbed slug={slug} siteUrl={siteUrl} />
        </div>
      ) : active ? (
        <Progress job={job!} />
      ) : (
        <div className="mt-4">
          {failed ? (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Tur oluşturulamadı{job?.error ? `: ${job.error}` : ""}. Videoyu
                yeniden çekip tekrar yükleyebilirsin.
              </span>
            </div>
          ) : null}

          <ul className="mb-4 space-y-1.5">
            {GUIDE.map((g) => (
              <li key={g} className="flex items-start gap-2 text-sm text-muted">
                <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                {g}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-on-accent shadow-soft transition-colors hover:bg-accent-strong disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Video className="h-4 w-4" />
            )}
            {uploading ? "Video yükleniyor…" : failed ? "Yeniden yükle" : "Video yükle"}
          </button>
          {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
          <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm"
            hidden
            onChange={(e) => onFile(e.target.files)}
          />
        </div>
      )}
    </div>
  );
}

function Progress({ job }: { job: Job }) {
  const stage = STAGE[job.state];
  const pct = Math.max(job.progress || 0, stage.pct);
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="inline-flex items-center gap-2 text-ink">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          {stage.label}
        </span>
        <span className="tabular-nums text-muted">{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-faint">
        İşlem sunucuda arka planda sürüyor; bu sayfadan ayrılabilirsin.
      </p>
    </div>
  );
}
