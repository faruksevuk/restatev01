"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl, {
  type Map as MLMap,
  type Marker,
  type StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { MapPin, Loader2 } from "lucide-react";

const ISTANBUL: [number, number] = [28.9784, 41.0082];

const OSM_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap katkıda bulunanlar",
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};

export type ResolvedPlace = {
  address?: string;
  district?: string;
  city?: string;
};

export function LocationPicker({
  lat,
  lng,
  onPick,
}: {
  lat: number | null;
  lng: number | null;
  onPick: (coords: { lat: number; lng: number }, place: ResolvedPlace) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const [loading, setLoading] = useState(false);

  async function reverseGeocode(la: number, ln: number): Promise<ResolvedPlace> {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${la}&lon=${ln}&accept-language=tr`,
        { headers: { "Accept-Language": "tr" } },
      );
      const j = await res.json();
      const a = j.address ?? {};
      return {
        address: j.display_name,
        district: a.suburb || a.town || a.city_district || a.county,
        city: a.province || a.city || a.state,
      };
    } catch {
      return {};
    }
  }

  function placeMarker(la: number, ln: number) {
    if (!map.current) return;
    if (!marker.current) {
      marker.current = new maplibregl.Marker({ color: "#d4af37" })
        .setLngLat([ln, la])
        .addTo(map.current);
    } else {
      marker.current.setLngLat([ln, la]);
    }
  }

  useEffect(() => {
    if (!container.current || map.current) return;
    const start: [number, number] =
      lat != null && lng != null ? [lng, lat] : ISTANBUL;
    const m = new maplibregl.Map({
      container: container.current,
      style: OSM_STYLE,
      center: start,
      zoom: lat != null ? 14 : 10,
      attributionControl: { compact: true },
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.current = m;
    if (lat != null && lng != null) placeMarker(lat, lng);

    m.on("click", async (e) => {
      const la = e.lngLat.lat;
      const ln = e.lngLat.lng;
      placeMarker(la, ln);
      setLoading(true);
      const place = await reverseGeocode(la, ln);
      setLoading(false);
      onPick({ lat: la, lng: ln }, place);
    });

    return () => {
      m.remove();
      map.current = null;
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-xl border border-line">
        <div ref={container} className="h-64 w-full" />
        <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-2.5 py-1 text-xs text-muted backdrop-blur">
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
          ) : (
            <MapPin className="h-3.5 w-3.5 text-accent" />
          )}
          Konumu işaretlemek için haritaya dokun
        </div>
      </div>
      {lat != null && lng != null ? (
        <p className="text-xs text-faint">
          Seçilen konum: {lat.toFixed(5)}, {lng.toFixed(5)}
        </p>
      ) : null}
    </div>
  );
}
