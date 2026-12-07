/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/components/maps/page.tsx
"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Search, Layers, LocateFixed, Filter, Store, ExternalLink } from "lucide-react";
import Link from "next/link";

import "leaflet/dist/leaflet.css";
import malangBoundaries from "@/app/maps/json/malang.json";
import { getDistrictColor, defaultColors } from "@/app/maps/utils/mapUtils";

const DEFAULT_CENTER: LatLngTuple = [-7.9666, 112.6326];
const DEFAULT_ZOOM = 12;

type LatLngTuple = [number, number];

interface Seller {
  id: number;
  name: string;
  location: LatLngTuple;
  category: string;
  description: string;
  ownerName: string;
  ownerImage: string;
}

const getLayerUrl = (style: string) => {
  switch (style) {
    case "streets":
      return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    case "satellite":
      return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    case "light":
      return "https://cartodb-basemaps-{s}.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png";
    case "dark":
      return "https://cartodb-basemaps-{s}.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png";
    default:
      return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  }
};

const LeafletMapPageComponent = () => {
  const [selectedLayer, setSelectedLayer] = useState("streets");
  const [layerOpen, setLayerOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedRadius, setSelectedRadius] = useState("5km");
  const [userLocation, setUserLocation] = useState<LatLngTuple | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isMapReady, setIsMapReady] = useState(false);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [leaflet, setLeaflet] = useState<typeof import("leaflet") | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>({
    mapInstance: null,
    userMarker: null,
    radiusCircle: null,
    tileLayer: null,
    geoJSONLayer: null,
  });
  const markersRef = useRef<any[]>([]);
  const sellerIconRef = useRef<any>(null);

  const filteredSellers = useMemo(() => {
    return sellers.filter((seller) => {
      const matchesSearch = seller.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "Semua" || seller.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [sellers, searchQuery, selectedCategory]);

  // Load Leaflet
  useEffect(() => {
    let isMounted = true;
    const loadLeaflet = async () => {
      if (typeof window !== "undefined") {
        try {
          const LModule = await import("leaflet");
          if (isMounted) {
            setLeaflet(LModule);
            sellerIconRef.current = LModule.icon({
              iconUrl: "/marker/store.svg",
              iconSize: [32, 32],
              iconAnchor: [16, 32],
              popupAnchor: [0, -32],
            });
          }
        } catch (error) {
          console.error("Gagal memuat modul Leaflet:", error);
        }
      }
    };
    loadLeaflet();
    return () => { isMounted = false; };
  }, []);

  // Initialize map with GeoJSON boundaries
  useEffect(() => {
    if (!leaflet || !mapContainerRef.current || mapRef.current.mapInstance) return;

    try {
      const map = leaflet.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);

      leaflet.control.zoom({ position: "bottomleft" }).addTo(map);
      leaflet.control.attribution({ position: "bottomright", prefix: false })
        .addAttribution('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>')
        .addTo(map);

      const tileLyr = leaflet.tileLayer(getLayerUrl(selectedLayer), {}).addTo(map);

      // Add GeoJSON district boundaries (same as /maps page)
      const geoJSONLayer = leaflet.geoJSON(malangBoundaries as any, {
        style: (feature: any) => {
          const districtName = feature?.properties?.wadmkc;
          const colors = districtName ? getDistrictColor(districtName) : defaultColors;
          return {
            fillColor: colors.fillColor,
            color: colors.color,
            weight: 2,
            opacity: 1,
            fillOpacity: 0.25,
          };
        },
        onEachFeature: (feature: any, layer: any) => {
          layer.on({
            mouseover: (e: any) => {
              const targetLayer = e.target;
              targetLayer.setStyle({ fillOpacity: 0.6, weight: 3, color: "#0d9488" });
              if (targetLayer.bringToFront) targetLayer.bringToFront();
            },
            mouseout: (e: any) => {
              const targetLayer = e.target;
              if (geoJSONLayer && typeof geoJSONLayer.options.style === "function") {
                targetLayer.setStyle(geoJSONLayer.options.style(feature));
              }
            },
          });

          if (feature.properties) {
            const props = feature.properties;
            const districtName = props.wadmkc;
            const jumlahKelurahan = props["jumlah kel"] || 0;
            const jumlahDesa = props["jumlah k_1"] || 0;

            const popupContent = `
              <div class="p-3 min-w-[200px]">
                <h3 class="font-bold text-gray-800 text-base mb-2">Kec. ${districtName || "Tidak Diketahui"}</h3>
                <div class="grid grid-cols-2 gap-2 text-xs">
                  <div class="bg-blue-50 p-2 rounded-lg">
                    <div class="text-blue-600 font-medium">Kelurahan</div>
                    <div class="text-blue-800 font-bold text-lg">${jumlahKelurahan}</div>
                  </div>
                  <div class="bg-green-50 p-2 rounded-lg">
                    <div class="text-green-600 font-medium">Desa</div>
                    <div class="text-green-800 font-bold text-lg">${jumlahDesa}</div>
                  </div>
                </div>
              </div>
            `;
            layer.bindPopup(popupContent, { minWidth: 220, maxWidth: 280, className: "district-popup" });
          }
        },
      }).addTo(map);

      mapRef.current.mapInstance = map;
      mapRef.current.tileLayer = tileLyr;
      mapRef.current.geoJSONLayer = geoJSONLayer;

      // Fit bounds to GeoJSON
      if (geoJSONLayer.getBounds().isValid()) {
        map.fitBounds(geoJSONLayer.getBounds(), { padding: [20, 20] });
      }

      setIsMapReady(true);

      const resizeObserver = new ResizeObserver(() => {
        mapRef.current.mapInstance?.invalidateSize();
      });
      resizeObserver.observe(mapContainerRef.current);

      return () => {
        resizeObserver.disconnect();
        mapRef.current.mapInstance?.remove();
        mapRef.current.mapInstance = null;
      };
    } catch (error) {
      console.error("Error menginisialisasi peta:", error);
    }
  }, [leaflet]);

  // Update tile layer
  useEffect(() => {
    if (isMapReady && mapRef.current.tileLayer) {
      mapRef.current.tileLayer.setUrl(getLayerUrl(selectedLayer));
    }
  }, [selectedLayer, isMapReady]);

  // Update user location
  useEffect(() => {
    if (!isMapReady || !mapRef.current.mapInstance || !leaflet || !userLocation) return;
    const map = mapRef.current.mapInstance;

    mapRef.current.userMarker?.remove();
    mapRef.current.radiusCircle?.remove();

    const zoomLevel = selectedRadius === "1km" ? 15 : selectedRadius === "5km" ? 13 : 11;
    map.setView(userLocation, zoomLevel);

    const userIcon = leaflet.divIcon({
      className: "user-marker",
      html: `<div class="h-8 w-8 rounded-full bg-white p-0.5 shadow-lg"><div class="h-full w-full rounded-full bg-teal-500 flex items-center justify-center"><span class="text-xs text-white font-bold">Anda</span></div></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    mapRef.current.userMarker = leaflet.marker(userLocation, { icon: userIcon }).addTo(map);

    const radiusInMeters = selectedRadius === "1km" ? 1000 : selectedRadius === "5km" ? 5000 : 10000;
    mapRef.current.radiusCircle = leaflet.circle(userLocation, {
      radius: radiusInMeters,
      color: "#0d9488",
      fillColor: "#14b8a6",
      fillOpacity: 0.1,
      weight: 2,
      dashArray: "5, 5",
    }).addTo(map);
  }, [userLocation, selectedRadius, isMapReady, leaflet]);

  // Update seller markers
  useEffect(() => {
    if (!isMapReady || !mapRef.current.mapInstance || !leaflet || !sellerIconRef.current) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    const newMarkers = filteredSellers.map((seller) => {
      const marker = leaflet.marker(seller.location, { icon: sellerIconRef.current })
        .bindPopup(
          `<div class="p-3 max-w-xs bg-white rounded-lg shadow-sm">
            <div class="flex items-center gap-3 mb-3 pb-2 border-b border-gray-100">
              <img src="${seller.ownerImage || "/images/default-avatar.png"}" alt="${seller.ownerName}" class="w-10 h-10 rounded-full object-cover border-2 border-teal-100"/>
              <div>
                <h3 class="font-bold text-gray-800 text-sm">${seller.name}</h3>
                <p class="text-xs text-gray-500">${seller.ownerName}</p>
              </div>
            </div>
            <span class="px-2 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-medium">${seller.category}</span>
            <p class="text-xs text-gray-600 mt-2">${seller.description}</p>
          </div>`,
          { maxWidth: 280, className: "seller-popup" }
        );
      marker.addTo(mapRef.current.mapInstance);
      return marker;
    });
    markersRef.current = newMarkers;
  }, [filteredSellers, isMapReady, leaflet]);

  // Fetch sellers
  useEffect(() => {
    const fetchSellers = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/sellers");
        if (!response.ok) throw new Error("Gagal mengambil data penjual");
        const data = await response.json();
        setSellers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSellers();
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/sellers");
      if (!response.ok) throw new Error("Gagal memuat ulang data");
      setSellers(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const requestLocationPermission = useCallback(() => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setUserLocation([pos.coords.latitude, pos.coords.longitude]); setIsLocating(false); },
      () => setIsLocating(false),
      { timeout: 10000 }
    );
  }, []);

  return (
    <div className="relative w-full">
      <div className="relative w-full h-[450px] md:h-[550px] rounded-xl overflow-hidden shadow-xl border border-gray-200">
        {/* Top Controls */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
          <div className="relative">
            <button onClick={() => setShowSearch(!showSearch)} className="bg-white/95 backdrop-blur-sm rounded-lg shadow-md h-9 w-9 flex items-center justify-center hover:bg-white transition-colors border border-gray-200">
              <Search size={16} className="text-teal-600" />
            </button>
            {showSearch && (
              <div className="absolute right-0 top-11 bg-white rounded-lg shadow-xl p-3 w-64 border border-gray-200">
                <input type="text" placeholder="Cari nama toko..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" autoFocus />
              </div>
            )}
          </div>

          <button onClick={handleRefresh} disabled={isRefreshing}
            className="bg-white/95 backdrop-blur-sm rounded-lg shadow-md h-9 w-9 flex items-center justify-center hover:bg-white transition-colors border border-gray-200 disabled:opacity-50">
            <svg className={`w-4 h-4 text-teal-600 ${isRefreshing ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          <div className="relative">
            <button onClick={(e) => { e.stopPropagation(); setFilterOpen(!filterOpen); setLayerOpen(false); }}
              className="bg-white/95 backdrop-blur-sm rounded-lg shadow-md h-9 px-3 flex items-center gap-2 hover:bg-white transition-colors border border-gray-200">
              <Filter size={14} className="text-teal-600" />
              <span className="text-xs font-medium text-gray-700">Filter</span>
            </button>
            {filterOpen && (
              <div className="mt-1 bg-white shadow-xl rounded-lg p-4 absolute top-full right-0 w-56 z-30 border border-gray-200" onClick={(e) => e.stopPropagation()}>
                <div className="mb-3">
                  <span className="text-xs font-semibold text-gray-700 block mb-2">Radius:</span>
                  <div className="flex gap-1.5">
                    {["1km", "5km", "10km"].map((r) => (
                      <button key={r} onClick={() => setSelectedRadius(r)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${selectedRadius === r ? "bg-teal-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-2">Kategori:</label>
                  <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    <option>Semua</option><option>Elektronik</option><option>Furniture</option><option>Pakaian</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button onClick={(e) => { e.stopPropagation(); setLayerOpen(!layerOpen); setFilterOpen(false); }}
              className="bg-white/95 backdrop-blur-sm rounded-lg shadow-md h-9 px-3 flex items-center gap-2 hover:bg-white transition-colors border border-gray-200">
              <Layers size={14} className="text-teal-600" />
              <span className="text-xs font-medium text-gray-700">Layer</span>
            </button>
            {layerOpen && (
              <div className="absolute right-0 mt-1 bg-white rounded-lg shadow-xl p-2 w-40 z-30 border border-gray-200" onClick={(e) => e.stopPropagation()}>
                {[{ id: "streets", name: "Jalan", icon: "🗺️" }, { id: "satellite", name: "Satelit", icon: "🛰️" }, { id: "light", name: "Terang", icon: "☀️" }, { id: "dark", name: "Gelap", icon: "🌙" }].map((l) => (
                  <button key={l.id} onClick={() => { setSelectedLayer(l.id); setLayerOpen(false); }}
                    className={`flex items-center w-full text-xs p-2 rounded-lg transition-colors ${selectedLayer === l.id ? "bg-teal-50 text-teal-700" : "hover:bg-gray-50 text-gray-600"}`}>
                    <span className="mr-2">{l.icon}</span>
                    <span className="font-medium">{l.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Map */}
        <div ref={mapContainerRef} className="h-full w-full" style={{ zIndex: 5 }}>
          {!isMapReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-30">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm text-gray-500">Memuat peta...</p>
              </div>
            </div>
          )}
        </div>

        {/* Location Button */}
        <button onClick={requestLocationPermission} disabled={isLocating || !isMapReady}
          className="absolute bottom-16 left-3 z-20 bg-white/95 backdrop-blur-sm rounded-lg p-2 shadow-md hover:bg-white transition-colors border border-gray-200 disabled:opacity-50">
          {isLocating ? (
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-teal-500"></div>
          ) : (
            <LocateFixed size={20} className="text-teal-600" />
          )}
        </button>

        {/* Bottom Bar */}
        {isMapReady && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-20">
            <div className="bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg text-xs shadow-md border border-gray-200 flex items-center gap-2">
              <Store size={14} className="text-teal-600" />
              <span className="font-medium text-gray-700">{filteredSellers.length} toko</span>
            </div>
            <Link href="/maps"
              className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-xs font-medium shadow-md transition-colors flex items-center gap-1.5">
              <span>Peta Lengkap</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeafletMapPageComponent;
