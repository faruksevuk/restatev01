"use client";

import { useEffect, useRef } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { track } from "@/lib/analytics";

/** Fires a single page_view on mount + streams field web-vitals (FR-10). */
export function TrackView({ propertyId }: { propertyId: string }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    track("page_view", propertyId);
  }, [propertyId]);

  // Web-vitals are stored as page_view rows carrying meta.web_vital, so pure
  // page views can be counted with `meta->>'web_vital' is null`.
  useReportWebVitals((metric) => {
    track("page_view", propertyId, {
      web_vital: metric.name,
      value: Math.round(metric.value),
    });
  });

  return null;
}
