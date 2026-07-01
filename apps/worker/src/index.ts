import "dotenv/config";
import { createAdminClient } from "@emlak/db/admin";

/**
 * Splat pipeline worker (skeleton — M0).
 *
 * This process runs on the GPU host (RunPod), NEVER on Vercel. For M0 it only
 * proves it can boot and reach Supabase with the service-role key. The real
 * job-claiming loop (SELECT ... FOR UPDATE SKIP LOCKED) and the staged
 * ffmpeg → COLMAP → gsplat → splat-transform pipeline land in M3 (FR-3).
 */
async function main() {
  console.log("[worker] emlak-platform splat worker booting…");

  const supabase = createAdminClient();

  // M0 connectivity check: round-trip the health RPC with the service role.
  const { data, error } = await supabase.rpc("health");
  if (error) {
    console.error("[worker] Supabase health check FAILED:", error.message);
    process.exitCode = 1;
    return;
  }

  console.log(`[worker] Supabase reachable — health() → ${data}`);
  console.log("[worker] No job loop yet (M0). Idle.");
}

main().catch((err) => {
  console.error("[worker] fatal:", err);
  process.exit(1);
});
