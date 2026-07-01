/**
 * Splat viewer wrapper (PlayCanvas + SuperSplat), page + iframe embed.
 *
 * Placeholder for M0 — the real viewer (streamed LOD, touch/drag nav, mobile
 * size budget) is built in M3 (FR-5, FR-9). Kept as a package from day one so
 * both the public page and /embed/[slug] import one implementation.
 */
export const VIEWER_PACKAGE = "@emlak/viewer" as const;
