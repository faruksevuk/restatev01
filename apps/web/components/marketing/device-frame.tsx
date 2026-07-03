import Image from "next/image";
import { cn } from "@emlak/ui/cn";

/**
 * Pure-CSS device chrome around real product screenshots (no external assets).
 * Screenshots live in /public/screens/*.webp with explicit dims → no CLS.
 */
export function BrowserFrame({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-line bg-surface shadow-float",
        className,
      )}
    >
      <div className="flex items-center gap-1.5 border-b border-line bg-surface-2/70 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
        <span className="mx-auto hidden h-5 w-1/2 rounded-full bg-surface-3/80 sm:block" />
      </div>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 640px"
        className="w-full"
      />
    </div>
  );
}

export function PhoneFrame({
  src,
  alt,
  width,
  height,
  className,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-fit overflow-hidden rounded-[38px] border-[6px] border-ink bg-ink shadow-float",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-[32px]">
        <span className="absolute left-1/2 top-2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-ink" />
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="(max-width: 640px) 60vw, 280px"
          className="w-full"
        />
      </div>
    </div>
  );
}
