import Link from "next/link";
import { CheckCircle2, ExternalLink, Video } from "lucide-react";
import { CopyEmbed } from "./copy-embed";
import { JobStatus, type Job } from "./job-status";

const isActive = (s: Job["state"]) => s !== "ready" && s !== "failed";

/**
 * Compact 3D-tour status + entry card on the property edit page. The actual
 * capture (guide → camera → upload) lives on the dedicated /capture/[id] flow;
 * live job status is delegated to the shared <JobStatus> (Realtime).
 */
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
  const ready = hasTour || initialJob?.state === "ready";
  const active = initialJob != null && isActive(initialJob.state);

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
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Link href={`/p/${slug}`} target="_blank">
              <span className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ink hover:border-accent/60">
                <ExternalLink className="h-4 w-4 text-accent" /> Turu gör
              </span>
            </Link>
            <Link
              href={`/capture/${propertyId}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-lime-700 hover:text-accent-strong"
            >
              <Video className="h-4 w-4" /> Yeniden çek
            </Link>
          </div>
          <CopyEmbed slug={slug} siteUrl={siteUrl} />
        </div>
      ) : active ? (
        <div className="mt-4 space-y-4">
          <JobStatus propertyId={propertyId} initialJob={initialJob} slug={slug} />
          <Link
            href={`/capture/${propertyId}`}
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
          >
            Çekim ekranını aç →
          </Link>
        </div>
      ) : (
        <div className="mt-4">
          <p className="max-w-md text-sm text-muted">
            Telefonla çektiğin videoyu yükle; sistem otomatik olarak gezilebilir
            bir 3B tura dönüştürsün.
          </p>
          {initialJob?.state === "failed" ? (
            <div className="mt-4">
              <JobStatus
                propertyId={propertyId}
                initialJob={initialJob}
                slug={slug}
              />
            </div>
          ) : null}
          <Link href={`/capture/${propertyId}`} className="mt-4 inline-block">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-lime transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-accent-strong">
              <Video className="h-4 w-4" />
              {initialJob?.state === "failed" ? "Yeniden çek" : "3B Tur çek"}
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
