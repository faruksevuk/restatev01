import "dotenv/config";
import { env, assertConfigured } from "./env.js";
import { claimJob, failJob, setState, incrementRetries, heartbeat } from "./supabase.js";
import { processJob } from "./pipeline.js";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Splat pipeline worker (FR-3). Runs on the GPU host (own machine or a rented
 * pod), NEVER on Vercel. Claims one queued job at a time, runs the staged
 * pipeline, and applies bounded retries with a dead-letter terminal state.
 */
async function main() {
  assertConfigured();
  console.log(
    `[worker] up · mode=${env.MOCK ? "MOCK (no GPU)" : "GPU"} · poll=${env.POLL_INTERVAL_MS}ms`,
  );

  // graceful shutdown
  let stopping = false;
  for (const sig of ["SIGINT", "SIGTERM"]) {
    process.on(sig, () => {
      console.log(`[worker] ${sig} — finishing current job then exiting`);
      stopping = true;
    });
  }

  while (!stopping) {
    let job;
    try {
      job = await claimJob();
    } catch (e) {
      console.error("[worker] claim error:", e);
      await sleep(env.POLL_INTERVAL_MS);
      continue;
    }

    if (!job) {
      await sleep(env.POLL_INTERVAL_MS);
      continue;
    }

    console.log(`[worker] claimed job ${job.id} (property ${job.property_id})`);
    const hb = setInterval(() => {
      void heartbeat(job.id).catch(() => {});
    }, 60_000);
    try {
      await processJob(job);
      console.log(`[worker] job ${job.id} → ready`);
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      const retries = (job.retries ?? 0) + 1;
      if (retries <= env.MAX_RETRIES) {
        console.warn(`[worker] job ${job.id} failed (${reason}); retry ${retries}/${env.MAX_RETRIES}`);
        await incrementRetries(job.id, retries);
        await sleep(2000 * retries); // linear backoff
        await setState(job.id, "queued"); // re-queue for another claim
      } else {
        console.error(`[worker] job ${job.id} dead-lettered: ${reason}`);
        await failJob(job.id, reason);
      }
    } finally {
      clearInterval(hb);
    }
  }

  console.log("[worker] stopped.");
}

main().catch((err) => {
  console.error("[worker] fatal:", err);
  process.exit(1);
});
