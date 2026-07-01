import { createAdminClient } from "@emlak/db/admin";
import type { Database } from "@emlak/db/types";

type Job = Database["public"]["Tables"]["jobs"]["Row"];
type JobState = Database["public"]["Enums"]["job_state"];

export const admin = createAdminClient();

/** Atomically claim the next queued job (FOR UPDATE SKIP LOCKED). */
export async function claimJob(): Promise<Job | null> {
  const { data, error } = await admin.rpc("claim_job");
  if (error) throw new Error(`claim_job failed: ${error.message}`);
  // A composite-returning RPC yields a null-filled row (not SQL NULL) when the
  // queue is empty — treat a row without an id as "no job".
  const job = data as Job | null;
  return job && job.id ? job : null;
}

export async function setState(
  jobId: string,
  state: JobState,
  progress?: number,
) {
  const { error } = await admin
    .from("jobs")
    .update({ state, ...(progress != null ? { progress } : {}) })
    .eq("id", jobId);
  if (error) throw new Error(`setState(${state}) failed: ${error.message}`);
}

export async function setProgress(jobId: string, progress: number) {
  const { error } = await admin
    .from("jobs")
    .update({ progress })
    .eq("id", jobId);
  if (error) throw new Error(`setProgress failed: ${error.message}`);
}

/** Touch the job so the stale-reclaim (claim_job) doesn't steal a live job. */
export async function heartbeat(jobId: string) {
  const { error } = await admin
    .from("jobs")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", jobId);
  if (error) throw new Error(`heartbeat failed: ${error.message}`);
}

/** Dead-letter: mark the job failed with a clear reason (FR-3). */
export async function failJob(jobId: string, reason: string) {
  const { error } = await admin
    .from("jobs")
    .update({ state: "failed", error: reason.slice(0, 500) })
    .eq("id", jobId);
  if (error) throw new Error(`failJob failed: ${error.message}`);
}

export async function incrementRetries(jobId: string, retries: number) {
  const { error } = await admin
    .from("jobs")
    .update({ retries })
    .eq("id", jobId);
  if (error) throw new Error(`incrementRetries failed: ${error.message}`);
}

/** Download the source capture video to a local path via a signed URL. */
export async function signedVideoUrl(path: string): Promise<string> {
  const { data, error } = await admin.storage
    .from("raw-videos")
    .createSignedUrl(path, 60 * 30);
  if (error || !data) throw new Error("could not sign raw video url");
  return data.signedUrl;
}

/** Upload the optimized splat and return its public URL. */
export async function uploadSplat(
  key: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<string> {
  const up = await admin.storage
    .from("property-media")
    .upload(key, bytes, { contentType, upsert: true });
  if (up.error) throw new Error(`splat upload failed: ${up.error.message}`);
  return admin.storage.from("property-media").getPublicUrl(key).data.publicUrl;
}

/**
 * Publish step (FR-3/FR-4): create the tours row, flip has_tour, notify agent.
 * qaPass=false leaves has_tour false so the public page keeps the photo fallback.
 */
export async function publishTour(job: Job, result: {
  splatUrl: string | null;
  gaussianCount: number | null;
  fileBytes: number | null;
  qaPass: boolean;
}) {
  if (result.splatUrl) {
    // Upsert on job_id so a retry/stale-reclaim re-run updates the same tours
    // row instead of inserting a duplicate (idempotent publish).
    const { error } = await admin
      .from("tours")
      .upsert(
        {
          property_id: job.property_id,
          job_id: job.id,
          agent_id: job.agent_id,
          splat_url: result.splatUrl,
          gaussian_count: result.gaussianCount,
          file_bytes: result.fileBytes,
          qa_status: result.qaPass ? "pass" : "fail",
        },
        { onConflict: "job_id" },
      );
    if (error) throw new Error(`publishTour failed: ${error.message}`);
  }
  const { error: pErr } = await admin
    .from("properties")
    .update({ has_tour: result.qaPass })
    .eq("id", job.property_id);
  if (pErr) throw new Error(`has_tour update failed: ${pErr.message}`);
}

export type { Job };
