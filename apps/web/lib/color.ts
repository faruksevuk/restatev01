import type { CSSProperties } from "react";

/** Readable text color (dark ink or white) to place ON a given brand color. */
export function readableOn(hex: string): string {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return "#16210a";
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 150 ? "#16210a" : "#ffffff";
}

/**
 * Inline style that re-skins a subtree to an agent's brand color by overriding
 * the accent CSS vars (cascades to every `text-accent`/`bg-accent` child). Also
 * flips `--color-on-accent` to stay readable on dark brand colors. Returns
 * undefined when no valid brand color (keeps the global lime theme).
 */
export function brandTheme(color: string | null | undefined): CSSProperties | undefined {
  if (!color || !/^#[0-9a-fA-F]{6}$/.test(color)) return undefined;
  return {
    "--color-accent": color,
    "--color-accent-strong": color,
    "--color-accent-dim": color,
    "--color-on-accent": readableOn(color),
  } as CSSProperties;
}
