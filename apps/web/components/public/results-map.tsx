"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";

type Point = { slug: string; title: string; lat: number; lng: number };

export function ResultsMap({ points }: { points: Point[] }) {
  const container = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (!container.current || mapRef.current || points.length === 0) return;
    let cancelled = false;

    (async () => {
      const maplibregl = (await import("maplibre-gl")).default;
      if (cancelled || !container.current) return;

      const style = {
        version: 8 as const,
        sources: {
          osm: {
            type: "raster" as const,
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap katkıda bulunanlar",
          },
        },
        layers: [{ id: "osm", type: "raster" as const, source: "osm" }],
      };

      const map = new maplibregl.Map({
        container: container.current,
        style,
        center: [points[0].lng, points[0].lat],
        zoom: 11,
        attributionControl: { compact: true },
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      mapRef.current = map;

      const bounds = new maplibregl.LngLatBounds();
      for (const p of points) {
        const el = document.createElement("a");
        el.href = `/p/${p.slug}`;
        el.title = p.title;
        el.style.cssText =
          "display:block;width:18px;height:18px;border-radius:50%;background:#5f8471;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);cursor:pointer";
        // Build the popup via DOM (textContent) — never interpolate the
        // agent-controlled title into raw HTML (XSS).
        const link = document.createElement("a");
        link.href = `/p/${encodeURIComponent(p.slug)}`;
        link.textContent = p.title;
        link.style.cssText =
          "font-weight:600;color:#211e19;text-decoration:none";
        new maplibregl.Marker({ element: el })
          .setLngLat([p.lng, p.lat])
          .setPopup(new maplibregl.Popup({ offset: 16 }).setDOMContent(link))
          .addTo(map);
        bounds.extend([p.lng, p.lat]);
      }
      if (points.length > 1) map.fitBounds(bounds, { padding: 60, maxZoom: 15 });
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove?.();
      mapRef.current = null;
    };
  }, [points]);

  return (
    <div
      ref={container}
      className="h-96 w-full overflow-hidden rounded-2xl border border-line"
    />
  );
}
