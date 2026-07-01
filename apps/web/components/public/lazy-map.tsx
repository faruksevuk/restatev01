"use client";

import dynamic from "next/dynamic";

// MapLibre is heavy (~200kB); keep it out of the initial bundle and load it
// client-side only when the public page renders the location section.
const StaticMap = dynamic(
  () => import("./static-map").then((m) => m.StaticMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-72 w-full animate-pulse rounded-2xl border border-line bg-surface-2" />
    ),
  },
);

export function LazyMap({ lat, lng }: { lat: number; lng: number }) {
  return <StaticMap lat={lat} lng={lng} />;
}
