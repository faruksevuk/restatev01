/** Worker configuration. All secrets are worker-only (never in the web app). */
export const env = {
  SUPABASE_URL: process.env.SUPABASE_URL ?? "",
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  // Mock mode drives the full state machine WITHOUT a GPU (for orchestration
  // tests). It never fabricates a real tour: it fails QA so the page keeps the
  // photo fallback. Real tours require the CUDA pipeline (WORKER_MOCK unset).
  MOCK: process.env.WORKER_MOCK === "1",
  POLL_INTERVAL_MS: Number(process.env.WORKER_POLL_MS ?? 4000),
  // Per-stage timeouts (ms). COLMAP + training dominate.
  TIMEOUTS: {
    fetch: 120_000,
    extract: 300_000,
    reconstruct: 1_800_000,
    train: 3_600_000,
    optimize: 600_000,
    qa: 120_000,
    publish: 300_000,
  } as Record<string, number>,
  MAX_RETRIES: 2,
  // Hard splat size budget (bytes) — mobile memory bound (NFR §12, ~40MB).
  SPLAT_BUDGET_BYTES: Number(process.env.SPLAT_BUDGET_BYTES ?? 40 * 1024 * 1024),
};

export function assertConfigured() {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "Worker requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see apps/worker/.env).",
    );
  }
}
