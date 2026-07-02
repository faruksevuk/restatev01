import { mkdtemp, rm, writeFile, readFile, mkdir, symlink, cp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { env } from "./env.js";
import { localRunner, sh } from "./gpu.js";
import {
  setState,
  setProgress,
  signedVideoUrl,
  uploadSplat,
  publishTour,
  type Job,
} from "./supabase.js";

type StageResult = {
  splatUrl: string | null;
  gaussianCount: number | null;
  fileBytes: number | null;
  qaPass: boolean;
};

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out`)), ms),
    ),
  ]);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Expose the extracted frames as the COLMAP dataset's images/ dir (Brush
 * expects images/ next to sparse/0/). Symlink where allowed, else copy. */
async function linkFrames(framesDir: string, imagesDir: string): Promise<void> {
  try {
    await symlink(framesDir, imagesDir, "dir");
  } catch {
    await cp(framesDir, imagesDir, { recursive: true });
  }
}

/**
 * Full staged pipeline for one job (FR-3):
 *   extract → reconstruct → train → optimize → qa → publish
 * Each stage updates state+progress and is bounded by a per-stage timeout.
 * MOCK mode exercises the whole state machine without a GPU and deliberately
 * fails QA, so the public page keeps the photo fallback (never a fake tour).
 */
export async function processJob(job: Job): Promise<void> {
  const work = await mkdtemp(join(tmpdir(), `splat-${job.id}-`));
  try {
    // 1) extract (state already 'extracting' from claim_job)
    await setProgress(job.id, 15);
    const framesDir = join(work, "frames");
    await mkdir(framesDir, { recursive: true });
    if (!env.MOCK) {
      if (!job.source_video_url) throw new Error("job has no source video");
      const url = await signedVideoUrl(job.source_video_url);
      // AbortSignal.timeout cancels the socket on timeout (no leaked connection).
      const res = await fetch(url, {
        signal: AbortSignal.timeout(env.TIMEOUTS.fetch),
      });
      if (!res.ok) {
        throw new Error(`video fetch failed: ${res.status} ${res.statusText}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      const videoPath = join(work, "input.mp4");
      await writeFile(videoPath, buf);
      // Sample sharp frames (mpdecimate drops blurry/dupes) and downscale to
      // ≤1600px wide — 6GB-safe for reconstruction + training.
      await sh(
        "ffmpeg",
        [
          "-i", videoPath,
          "-vf", "mpdecimate,setpts=N/FRAME_RATE/TB,fps=6,scale='min(1600,iw)':-2",
          `${framesDir}/f_%04d.jpg`,
        ],
        { timeoutMs: env.TIMEOUTS.extract },
      );
    } else {
      await sleep(400);
    }

    // 2) reconstruct
    await setState(job.id, "reconstructing", 40);
    const reconDir = join(work, "recon");
    await mkdir(reconDir, { recursive: true });
    if (!env.MOCK) {
      await localRunner.reconstruct(framesDir, reconDir, env.TIMEOUTS.reconstruct);
      // Brush reads images from <dataset>/images; automatic_reconstructor only
      // writes sparse/ into the workspace, so wire the frames in.
      await linkFrames(framesDir, join(reconDir, "images"));
    } else {
      await sleep(400);
    }

    // 3) train (GPU)
    await setState(job.id, "training", 70);
    const plyPath = join(work, "splat.ply");
    if (!env.MOCK) {
      await localRunner.train(reconDir, plyPath, env.TIMEOUTS.train);
    } else {
      await sleep(500);
    }

    // 4) optimize (crop/compress to .sog within the mobile size budget)
    await setState(job.id, "optimizing", 90);
    const sogPath = join(work, "splat.sog");
    if (!env.MOCK) {
      await sh(
        "splat-transform",
        [plyPath, sogPath, "--max-size", String(env.SPLAT_BUDGET_BYTES)],
        { timeoutMs: env.TIMEOUTS.optimize },
      );
    } else {
      await sleep(300);
    }

    // 5) qa gate (FR-4)
    await setState(job.id, "qa", 96);
    let result: StageResult;
    if (!env.MOCK) {
      const bytes = await readFile(sogPath);
      const qaPass = bytes.byteLength > 0 && bytes.byteLength <= env.SPLAT_BUDGET_BYTES;
      const key = `${job.agent_id}/${job.property_id}/tour-${job.id}.sog`;
      const splatUrl = await withTimeout(
        uploadSplat(key, bytes, "application/octet-stream"),
        env.TIMEOUTS.qa,
        "qa-upload",
      );
      result = {
        splatUrl,
        gaussianCount: null,
        fileBytes: bytes.byteLength,
        qaPass,
      };
    } else {
      // Mock never ships a real tour: QA fails → photo fallback stays.
      result = { splatUrl: null, gaussianCount: null, fileBytes: null, qaPass: false };
    }

    // 6) publish
    await withTimeout(publishTour(job, result), env.TIMEOUTS.publish, "publish");
    await setState(job.id, "ready", 100);
  } finally {
    await rm(work, { recursive: true, force: true }).catch(() => {});
  }
}
