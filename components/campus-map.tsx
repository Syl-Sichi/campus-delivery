"use client";

import { useEffect, useRef } from "react";

interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  type?: "vendor" | "locker" | "hub" | "customer";
}

interface CampusMapProps {
  center?: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  height?: string;
  className?: string;
}

/**
 * Lightweight campus map using Leaflet + OpenStreetMap (no API key required).
 * Default center is a generic campus-like location — override with real coords.
 */
export function CampusMap({
  center = [6.5244, 3.3792], // Lagos area as placeholder — replace with your campus
  zoom = 15,
  markers = [],
  height = "320px",
  className = "",
}: CampusMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mapRef.current) return;

    let cancelled = false;

    async function init() {
      const L = (await import("leaflet")).default;
      // @ts-ignore
      await import("leaflet/dist/leaflet.css");

      if (cancelled || !mapRef.current) return;

      // Fix default marker icons in Next.js
      // @ts-ignore
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (mapInstance.current) {
        mapInstance.current.remove();
      }

      const map = L.map(mapRef.current).setView(center, zoom);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);

      markers.forEach((m) => {
        const marker = L.marker([m.lat, m.lng]).addTo(map);
        marker.bindPopup(`<strong>${m.label}</strong>${m.type ? `<br/><span style="font-size:12px;color:#666">${m.type}</span>` : ""}`);
      });

      mapInstance.current = map;
    }

    init();

    return () => {
      cancelled = true;
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [center, zoom, markers]);

  return (
    <div
      ref={mapRef}
      className={`rounded-xl overflow-hidden border ${className}`}
      style={{ height, width: "100%" }}
    />
  );
}
