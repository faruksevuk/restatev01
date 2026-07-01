"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Animated lime hero background: a panning gradient wash + slowly drifting mesh
 * blobs. Place inside a `relative overflow-hidden` hero container (absolute).
 */
export function GradientHero({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <div className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className ?? ""}`}>
      <div
        className="absolute inset-0 opacity-70 hero-gradient"
        style={reduced ? { animation: "none" } : undefined}
      />
      <motion.div
        className="absolute inset-0"
        style={{ backgroundImage: "var(--gradient-lime-mesh)" }}
        animate={reduced ? undefined : { x: [0, 24, 0], y: [0, -18, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* fade to page base at the bottom for a clean seam */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--color-base)]" />
    </div>
  );
}
