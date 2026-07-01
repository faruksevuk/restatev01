"use client";

import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { pageTransition } from "@/lib/motion";

/**
 * template.tsx re-mounts on every navigation, so this gives a gentle enter
 * transition per route (App-Router-correct — no AnimatePresence on route change).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const pathname = usePathname();
  // FR-9: iframe embeds stay JS-light with no enter transition (no flash in
  // marketplace iframes); reduced-motion also opts out everywhere.
  if (reduced || pathname?.startsWith("/embed")) return <>{children}</>;
  return (
    <motion.div initial={pageTransition.initial} animate={pageTransition.animate}>
      {children}
    </motion.div>
  );
}
