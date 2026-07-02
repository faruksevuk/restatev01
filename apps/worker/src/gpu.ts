import { spawn } from "node:child_process";
import { dirname, basename } from "node:path";

// Trainer is env-overridable so the exact binary/flags are finalized on the
// first hands-on run without a code change. Brush (Rust/wgpu) is the default —
// it runs on the 6GB RTX 3060. Steps/resolution kept modest for 6GB VRAM.
const TRAINER_BIN = process.env.TRAINER_BIN ?? "brush";
const TRAIN_STEPS = process.env.TRAIN_STEPS ?? "18000";
const TRAIN_MAX_RES = process.env.TRAIN_MAX_RES ?? "1600";

/**
 * GPU runner interface — the ONLY host-specific part of the pipeline.
 * `local` runs the CUDA tools on this machine (your own GPU or a rented pod).
 * A serverless implementation (e.g. RunPod) can be dropped in later without
 * touching the orchestrator.
 */
export interface GpuRunner {
  /** Structure-from-Motion: frames dir -> posed sparse reconstruction dir. */
  reconstruct(framesDir: string, outDir: string, timeoutMs: number): Promise<void>;
  /** Train the Gaussian splat from the posed reconstruction. */
  train(reconDir: string, outPly: string, timeoutMs: number): Promise<void>;
}

/** Run a command with a hard timeout; reject with stderr on non-zero/timeout. */
export function sh(
  cmd: string,
  args: string[],
  opts: { cwd?: string; timeoutMs: number },
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: opts.cwd, stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`${cmd} timed out after ${opts.timeoutMs}ms`));
    }, opts.timeoutMs);
    child.stderr?.on("data", (d) => (stderr += d.toString().slice(0, 2000)));
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(new Error(`${cmd} failed to start: ${e.message}`));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`${cmd} exited ${code}: ${stderr.slice(-500)}`));
    });
  });
}

/**
 * Local CUDA runner. Expects COLMAP/GLOMAP and a gsplat trainer on PATH — i.e.
 * this process runs on a machine with an NVIDIA GPU (your own box or a pod).
 */
export const localRunner: GpuRunner = {
  async reconstruct(framesDir, outDir, timeoutMs) {
    // COLMAP automatic reconstruction (feature → match → mapper). Sparse only
    // (--dense 0): we don't need MVS; a single phone camera; medium quality is
    // plenty for a walkthrough and much faster on a CPU-COLMAP build.
    await sh(
      "colmap",
      [
        "automatic_reconstructor",
        "--image_path", framesDir,
        "--workspace_path", outDir,
        "--dense", "0",
        "--single_camera", "1",
        "--quality", "medium",
      ],
      { timeoutMs },
    );
  },
  async train(reconDir, outPly, timeoutMs) {
    // Brush trainer. Expects a COLMAP dataset dir (images/ + sparse/0/) — the
    // pipeline links frames into reconDir/images before this runs. Exact flag
    // names are confirmed against `brush --help` on first setup; override via
    // TRAINER_BIN / TRAIN_STEPS / TRAIN_MAX_RES if they differ.
    await sh(
      TRAINER_BIN,
      [
        reconDir,
        "--export-path", dirname(outPly),
        "--export-name", basename(outPly),
        "--total-steps", TRAIN_STEPS,
        "--max-resolution", TRAIN_MAX_RES,
      ],
      { timeoutMs },
    );
  },
};
