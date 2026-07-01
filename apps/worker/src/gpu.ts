import { spawn } from "node:child_process";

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
    // COLMAP automatic reconstruction (feature → match → mapper).
    await sh(
      "colmap",
      ["automatic_reconstructor", "--image_path", framesDir, "--workspace_path", outDir],
      { timeoutMs },
    );
  },
  async train(reconDir, outPly, timeoutMs) {
    // gsplat trainer (CLI contract; adjust flags to the installed trainer).
    await sh(
      "gsplat-train",
      ["--data", reconDir, "--output", outPly],
      { timeoutMs },
    );
  },
};
