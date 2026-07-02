"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@emlak/db";

export type JobState =
  | "queued"
  | "extracting"
  | "reconstructing"
  | "training"
  | "optimizing"
  | "qa"
  | "ready"
  | "failed";

export type Job = {
  id: string;
  state: JobState;
  progress: number;
  error: string | null;
};

// Processing stages only — `queued` gets an honest no-percent block, `ready` and
// `failed` are rendered separately.
const STAGE: Record<
  "extracting" | "reconstructing" | "training" | "optimizing" | "qa",
  { label: string; pct: number }
> = {
  extracting: { label: "Kareler çıkarılıyor", pct: 15 },
  reconstructing: { label: "Kamera konumları çözülüyor", pct: 35 },
  training: { label: "3B model eğitiliyor", pct: 65 },
  optimizing: { label: "Optimize ediliyor & sıkıştırılıyor", pct: 88 },
  qa: { label: "Kalite kontrol", pct: 96 },
};

/**
 * Live job status via Supabase Realtime (RLS-scoped to this agent). The card
 * updates itself the instant the worker claims/advances the job; on `ready` it
 * refreshes the route so server data (has_tour) re-renders. Honest about the
 * `queued` state: no fake percent while nothing is processing yet.
 */
export function JobStatus({
  propertyId,
  initialJob,
  slug,
}: {
  propertyId: string;
  initialJob: Job | null;
  slug?: string;
}) {
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(initialJob);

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

  if (!job) return null;

  if (job.state === "failed") {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Tur oluşturulamadı{job.error ? `: ${job.error}` : ""}. Videoyu yeniden
          çekip tekrar yükleyebilirsin.
        </span>
      </div>
    );
  }

  if (job.state === "ready") {
    return (
      <div className="rounded-xl border border-success/30 bg-success/10 px-4 py-3">
        <p className="inline-flex items-center gap-2 text-sm font-medium text-success">
          <CheckCircle2 className="h-4 w-4" /> Tur hazır
        </p>
        {slug ? (
          <Link
            href={`/p/${slug}`}
            target="_blank"
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-strong"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Turu gör
          </Link>
        ) : null}
      </div>
    );
  }

  // Honest queued state — nothing is processing yet, so no spinner/percent/bar.
  if (job.state === "queued") {
    return (
      <div className="rounded-xl border border-line bg-surface-2/50 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime-100 text-lime-700">
            <Clock className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-pulse rounded-full bg-accent" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">Sıraya alındı</p>
            <p className="text-sm text-muted">
              İşleme başlayınca burada canlı göreceksin.
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-faint">
          Videon güvenle yüklendi. Sırası gelince bu kart kendiliğinden
          güncellenir; sayfadan ayrılabilirsin.
        </p>
      </div>
    );
  }

  // Active processing — real bar + percent.
  const stage = STAGE[job.state];
  const pct = Math.max(job.progress || 0, stage.pct);
  return (
    <div className="rounded-xl border border-line bg-surface-2/50 px-4 py-4">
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
