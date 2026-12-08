/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useEffect, useRef, useState, useCallback } from "react";

import type {
  LatLngTuple,
  Map as LeafletMap,
  Marker,
  TileLayer,
  Icon as LeafletIcon,
  PointExpression,
} from "leaflet";
import "leaflet/dist/leaflet.css";

declare global {
  interface Window {
    L: typeof import("leaflet");
    setMapCallback?: (map: LeafletMap) => void;
    currentMapRef?: LeafletMap;
  }
}

interface SingleLocationMapProps {
  centerLat: number;
  centerLng: number;
  markerLat: number;
  markerLng: number;
  zoom?: number;
  popupText?: string;
  markerIconUrl?: string;
  markerIconSize?: PointExpression;
  markerIconAnchor?: PointExpression;
  markerPopupAnchor?: PointExpression;
  showControls?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const SingleLocationMap: React.FC<SingleLocationMapProps> = ({
  centerLat,
  centerLng,
  markerLat,
  markerLng,
  zoom = 14,
  popupText = "Lokasi Penjual",
  markerIconUrl = "/marker/store.svg",
  markerIconSize = [32, 32],
  markerIconAnchor = [16, 32],
  markerPopupAnchor = [0, -28],
  showControls = true,
  className = "h-80 w-full rounded-lg shadow-md",
  style,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const tileLayerRef = useRef<TileLayer | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [leafletModule, setLeafletModule] = useState<
    typeof import("leaflet") | null
  >(null);
  const isInitializedRef = useRef(false);

  // Muat modul Leaflet
  useEffect(() => {
    if (typeof window === "undefined" || leafletModule) return;
    let isMounted = true;

    const loadLeaflet = async () => {
      try {
        const mod = await import("leaflet");
        const L = ((mod as any).map ? mod : (mod as any).default) as typeof import("leaflet");

        if (isMounted && L) {
          setLeafletModule(L);
          window.L = L;
        }
      } catch (err) {
        console.error("Failed to load Leaflet:", err);
      }
    };

    loadLeaflet();
    return () => {
      isMounted = false;
    };
  }, [leafletModule]);

  // Memoize callback peta untuk cegah re-render
  const handleMapCallback = useCallback((map: LeafletMap) => {
    if (typeof window !== "undefined") {
      window.currentMapRef = map;
      if (window.setMapCallback) {
        window.setMapCallback(map);
      }
    }
  }, []);

  // Inisialisasi peta
  useEffect(() => {
    if (
      !leafletModule ||
      !mapContainerRef.current ||
      mapRef.current ||
      isInitializedRef.current ||
      markerLat === undefined ||
      markerLng === undefined
    ) {
      return;
    }

    isInitializedRef.current = true;

    try {
      const L = leafletModule;

      // Buat ikon kustom jika tersedia
      let customIcon: LeafletIcon | undefined = undefined;
      if (markerIconUrl) {
        customIcon = L.icon({
          iconUrl: markerIconUrl,
          iconSize: markerIconSize,
          iconAnchor: markerIconAnchor,
          popupAnchor: markerPopupAnchor,
        });
      }

      // Inisialisasi peta
      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: zoom,
        zoomControl: showControls,
        attributionControl: showControls,
        scrollWheelZoom: true,
      });

      // Tambah tile layer
      const tileLayer = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }
      );
      tileLayer.addTo(map);

      // Tambah marker
      const markerOptions = customIcon ? { icon: customIcon } : {};
      const marker = L.marker([markerLat, markerLng], markerOptions);
      marker.addTo(map);

      if (popupText) {
        marker.bindPopup(popupText).openPopup();
      }

      // Simpan referensi
      mapRef.current = map;
      markerRef.current = marker;
      tileLayerRef.current = tileLayer;

      // Siapkan resize observer
      const resizeObserver = new ResizeObserver(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      });

      if (mapContainerRef.current) {
        resizeObserver.observe(mapContainerRef.current);
      }

      setIsMapReady(true);
      handleMapCallback(map);

      // Fungsi cleanup
      return () => {
        resizeObserver.disconnect();

        // Bersihkan marker
        if (markerRef.current) {
          markerRef.current.remove();
          markerRef.current = null;
        }

        // Bersihkan tile layer
        if (tileLayerRef.current) {
          tileLayerRef.current.remove();
          tileLayerRef.current = null;
        }

        // Bersihkan peta
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }

        // Hapus referensi global
        if (typeof window !== "undefined" && window.currentMapRef === map) {
          window.currentMapRef = undefined;
        }

        isInitializedRef.current = false;
        setIsMapReady(false);
      };
    } catch (error) {
      console.error("Error initializing map:", error);
      isInitializedRef.current = false;
    }
  }, [
    leafletModule,
    centerLat,
    centerLng,
    markerLat,
    markerLng,
    zoom,
    markerIconUrl,
    JSON.stringify(markerIconSize),
    JSON.stringify(markerIconAnchor),
    JSON.stringify(markerPopupAnchor),
    handleMapCallback,
  ]);

  // Perbarui posisi marker dan popup saat props berubah
  useEffect(() => {
    if (
      !isMapReady ||
      !leafletModule ||
      !mapRef.current ||
      !markerRef.current ||
      markerLat === undefined ||
      markerLng === undefined
    ) {
      return;
    }

    const L = leafletModule;
    const newLatLng = L.latLng(markerLat, markerLng);

    // Perbarui posisi marker
    markerRef.current.setLatLng(newLatLng);

    // Perbarui ikon jika berubah
    if (markerIconUrl) {
      const newIcon = L.icon({
        iconUrl: markerIconUrl,
        iconSize: markerIconSize,
        iconAnchor: markerIconAnchor,
        popupAnchor: markerPopupAnchor,
      });
      markerRef.current.setIcon(newIcon);
    }

    // Perbarui popup
    if (popupText) {
      markerRef.current.setPopupContent(popupText);
      if (!markerRef.current.isPopupOpen()) {
        markerRef.current.openPopup();
      }
    }

    // Perbarui referensi global
    handleMapCallback(mapRef.current);
  }, [
    markerLat,
    markerLng,
    popupText,
    markerIconUrl,
    JSON.stringify(markerIconSize),
    JSON.stringify(markerIconAnchor),
    JSON.stringify(markerPopupAnchor),
    isMapReady,
    leafletModule,
    handleMapCallback,
  ]);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={style}
      key={`map-${centerLat}-${centerLng}-${markerLat}-${markerLng}`}
    >
      <div ref={mapContainerRef} className="w-full h-full z-10" />
      {!isMapReady && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-100 text-gray-500">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto mb-2" />
            <p className="text-sm">Memuat peta...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleLocationMap;
