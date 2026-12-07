/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/components/maps/SingleLocationMap.tsx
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

  // Load Leaflet module
  useEffect(() => {
    if (typeof window === "undefined" || leafletModule) return;

    const loadLeaflet = async () => {
      try {
        const L = await import("leaflet");

        // Fix default marker icons issue
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
          iconUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
          shadowUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        });

        setLeafletModule(L);
        window.L = L;
      } catch (err) {
        console.error("Failed to load Leaflet:", err);
      }
    };

    loadLeaflet();
  }, [leafletModule]);

  // Memoize map callback to prevent re-renders
  const handleMapCallback = useCallback((map: LeafletMap) => {
    if (typeof window !== "undefined") {
      window.currentMapRef = map;
      if (window.setMapCallback) {
        window.setMapCallback(map);
      }
    }
  }, []);

  // Initialize map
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

      // Create custom icon if provided
      let customIcon: LeafletIcon | undefined = undefined;
      if (markerIconUrl) {
        customIcon = L.icon({
          iconUrl: markerIconUrl,
          iconSize: markerIconSize,
          iconAnchor: markerIconAnchor,
          popupAnchor: markerPopupAnchor,
        });
      }

      // Initialize map
      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: zoom,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      // Add tile layer
      const tileLayer = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }
      );
      tileLayer.addTo(map);

      // Add marker
      const markerOptions = customIcon ? { icon: customIcon } : {};
      const marker = L.marker([markerLat, markerLng], markerOptions);
      marker.addTo(map);

      if (popupText) {
        marker.bindPopup(popupText).openPopup();
      }

      // Store references
      mapRef.current = map;
      markerRef.current = marker;
      tileLayerRef.current = tileLayer;

      // Setup resize observer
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

      // Cleanup function
      return () => {
        resizeObserver.disconnect();

        // Clean up marker
        if (markerRef.current) {
          markerRef.current.remove();
          markerRef.current = null;
        }

        // Clean up tile layer
        if (tileLayerRef.current) {
          tileLayerRef.current.remove();
          tileLayerRef.current = null;
        }

        // Clean up map
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }

        // Clear global reference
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

  // Update marker position and popup when props change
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

    // Update marker position
    markerRef.current.setLatLng(newLatLng);

    // Update icon if changed
    if (markerIconUrl) {
      const newIcon = L.icon({
        iconUrl: markerIconUrl,
        iconSize: markerIconSize,
        iconAnchor: markerIconAnchor,
        popupAnchor: markerPopupAnchor,
      });
      markerRef.current.setIcon(newIcon);
    }

    // Update popup
    if (popupText) {
      markerRef.current.setPopupContent(popupText);
      if (!markerRef.current.isPopupOpen()) {
        markerRef.current.openPopup();
      }
    }

    // Update global reference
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
      ref={mapContainerRef}
      className={className}
      style={style}
      key={`map-${centerLat}-${centerLng}-${markerLat}-${markerLng}`}
    >
      {!isMapReady && (
        <div className="flex items-center justify-center h-full bg-gray-200 text-gray-500 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p>Memuat peta...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleLocationMap;
