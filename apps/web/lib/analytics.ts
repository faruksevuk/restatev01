import type { AnalyticsType } from "@emlak/schemas";

/** Fire an analytics event (FR-10). Uses sendBeacon so it survives navigation. */
export function track(
  type: AnalyticsType,
  propertyId?: string | null,
  meta?: Record<string, unknown>,
) {
  try {
    const body = JSON.stringify({
      type,
      property_id: propertyId ?? null,
      meta: meta ?? {},
    });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/events",
        new Blob([body], { type: "application/json" }),
      );
    } else {
      void fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      });
    }
  } catch {
    /* analytics must never break the page */
  }
}
