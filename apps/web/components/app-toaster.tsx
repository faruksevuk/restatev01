"use client";

import { usePathname } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";

/** Global toast outlet. Skips /embed to keep the iframe widget JS-quiet. */
export function AppToaster() {
  const pathname = usePathname();
  if (pathname?.startsWith("/embed")) return null;
  return <Toaster position="top-center" richColors closeButton />;
}
