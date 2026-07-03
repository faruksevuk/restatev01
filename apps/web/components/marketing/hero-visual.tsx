"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Scroll-linked hero visual: the framed screenshot drifts up and straightens
 * slightly as you scroll. Degrades to a static block under reduced motion.
 */
export function HeroVisual({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [40, -60]);
  const rotate = useTransform(scrollYProgress, [0, 1], [2.5, -1.5]);

  if (reduced) return <div ref={ref}>{children}</div>;

  return (
    <div ref={ref}>
      <motion.div style={{ y, rotate }}>{children}</motion.div>
    </div>
  );
}
