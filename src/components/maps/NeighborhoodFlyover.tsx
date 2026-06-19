"use client";

import { useEffect, useRef } from "react";
import type { Map as MlMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// Auto bird's-eye flyover from a pinned lat/lng: free OpenFreeMap dark tiles,
// 3D extruded buildings, a continuous orbit, and a highlighted property marker
// at the exact location. MapLibre is imported lazily so it never runs in SSR.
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
        zoom: 16,
        pitch: 62,
        bearing: -20,
        attributionControl: { compact: true },
      });

      // Highlighted property marker (a haloed pin anchored to the exact location).
      const el = document.createElement("div");
      Object.assign(el.style, {
        width: "16px",
        height: "16px",
        borderRadius: "50%",
        background: "#caa75b",
        border: "2px solid #ffffff",
        boxShadow:
          "0 0 0 5px rgba(202,167,91,0.35), 0 0 0 12px rgba(202,167,91,0.15)",
      });
      new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat([lng, lat])
        .addTo(map);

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
          /* best-effort */
        }

        // Ground highlight ring under the marker.
        try {
          map.addSource("property-pin", {
            type: "geojson",
            data: {
              type: "Feature",
              geometry: { type: "Point", coordinates: [lng, lat] },
              properties: {},
            },
          });
          map.addLayer({
            id: "property-ring",
            type: "circle",
            source: "property-pin",
            paint: {
              "circle-radius": 26,
              "circle-color": "#caa75b",
              "circle-opacity": 0.18,
              "circle-stroke-color": "#caa75b",
              "circle-stroke-width": 1.5,
              "circle-stroke-opacity": 0.6,
            },
          });
        } catch {
          /* best-effort */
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
