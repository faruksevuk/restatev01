"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@emlak/ui/cn";

/**
 * Sticky top header that is transparent at the top of the page and gains a
 * blurred, bordered background once scrolled. Pass the inner bar as children
 * (e.g. Wordmark + nav actions).
 */
export function SiteHeader({
  children,
  className,
  maxWidth = "max-w-6xl",
}: {
  children: React.ReactNode;
  className?: string;
  maxWidth?: string;
}) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 24));

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300",
        scrolled
          ? "border-b border-line-soft bg-base/80 shadow-soft backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
        className,
      )}
    >
      <div className={cn("mx-auto flex items-center justify-between px-6 py-4", maxWidth)}>
        {children}
      </div>
    </motion.header>
  );
}
