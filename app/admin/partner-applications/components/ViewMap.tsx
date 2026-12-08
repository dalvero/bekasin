"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

interface ViewMapProps {
  latitude: number;
  longitude: number;
}

export default function ViewMap({ latitude, longitude }: ViewMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!mapContainerRef.current || mapRef.current) return;

    const isMobile = window.innerWidth < 768;
    const initialZoom = isMobile ? 14 : 15;

    mapRef.current = L.map(mapContainerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      touchZoom: true,
      dragging: true,
      maxZoom: 18,
      minZoom: 10,
    }).setView([latitude, longitude], initialZoom);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(mapRef.current);

    const iconSize: [number, number] = isMobile ? [24, 24] : [32, 32];
    const iconAnchor: [number, number] = isMobile ? [12, 24] : [16, 32];
    const popupAnchor: [number, number] = isMobile ? [0, -24] : [0, -32];

    const icon = L.icon({
      iconUrl: "/marker/mitra.svg",
      iconSize: iconSize,
      iconAnchor: iconAnchor,
      popupAnchor: popupAnchor,
    });

    L.marker([latitude, longitude], { icon }).addTo(mapRef.current);

    const handleResize = () => {
      if (mapRef.current) {
        // Perbarui ukuran peta saat ukuran kontainer berubah
        setTimeout(() => {
          mapRef.current?.invalidateSize();
        }, 100);
      }
    };

    window.addEventListener("resize", handleResize);

    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    }, 100);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [latitude, longitude]);

  return (
    <div
      ref={mapContainerRef}
      className="h-full w-full touch-manipulation"
      style={{
        minHeight: "200px",
        position: "relative",
        zIndex: 1,
      }}
    />
  );
}
