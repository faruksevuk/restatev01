"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE } from "@/lib/motion";

/**
 * Animates 0 → `to` when scrolled into view. Server passes the final value.
 * Formatting options are plain serializable props (no function props, so this
 * can be rendered from Server Components).
 */
export function CountUp({
  to,
  duration = 1.1,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  to: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });
  const reduced = useReducedMotion();

  const fmt = (n: number) =>
    prefix +
    n.toLocaleString("tr-TR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) +
    suffix;

  const [txt, setTxt] = useState(reduced ? fmt(to) : fmt(0));

  useEffect(() => {
    if (!inView || reduced) {
      setTxt(fmt(to));
      return;
    }
    const controls = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (v) => setTxt(fmt(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, to, reduced]);

  return (
    <span ref={ref} className={className}>
      {txt}
    </span>
  );
}
