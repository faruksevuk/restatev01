"use client";

import { useEffect, useRef } from "react";
import type { Map as MlMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// Auto bird's-eye flyover from a pinned lat/lng: free OpenFreeMap dark tiles,
// 3D extruded buildings, continuous orbit. MapLibre is imported lazily inside the
// effect so it never runs during SSR.
export function NeighborhoodFlyover({ lat, lng }: { lat: number; lng: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: MlMap | undefined;
    let raf = 0;
    let cancelled = false;

    (async () => {
      const maplibregl = (await import("maplibre-gl")).default;
      if (cancelled || !ref.current) return;

      map = new maplibregl.Map({
        container: ref.current,
        style: "https://tiles.openfreemap.org/styles/dark",
        center: [lng, lat],
        zoom: 15.5,
        pitch: 62,
        bearing: -20,
        attributionControl: { compact: true },
      });

      map.on("load", () => {
        if (!map) return;
        try {
          map.addLayer({
            id: "flyover-3d-buildings",
            source: "openmaptiles",
            "source-layer": "building",
            type: "fill-extrusion",
            minzoom: 14,
            paint: {
              "fill-extrusion-color": "#b9965a",
              "fill-extrusion-opacity": 0.55,
              "fill-extrusion-height": ["coalesce", ["get", "render_height"], 12],
              "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
            },
          });
        } catch {
          /* building layer is best-effort; the dark tilted map still looks good */
        }

        const reduce =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduce) {
          const orbit = () => {
            if (!map) return;
            map.setBearing((map.getBearing() + 0.12) % 360);
            raf = requestAnimationFrame(orbit);
          };
          raf = requestAnimationFrame(orbit);
          const stop = () => cancelAnimationFrame(raf);
          map.on("mousedown", stop);
          map.on("touchstart", stop);
          map.on("wheel", stop);
        }
      });
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      map?.remove();
    };
  }, [lat, lng]);

  return <div ref={ref} className="h-full w-full" />;
}
