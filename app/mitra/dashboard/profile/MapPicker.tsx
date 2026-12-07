import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { toast } from "react-hot-toast";
import { FiCrosshair } from "react-icons/fi";

interface MapPickerProps {
  coordinates: {
    latitude: number | null;
    longitude: number | null;
  };
  onSelectLocation: (lat: number, lng: number) => void;
}

export default function MapPicker({
  coordinates,
  onSelectLocation,
}: MapPickerProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          onSelectLocation(latitude, longitude);
          if (mapRef.current) {
            mapRef.current.setView([latitude, longitude], 16);
          }
          toast.success("Lokasi ditemukan!");
          setIsGettingLocation(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          toast.error(
            "Gagal mendapatkan lokasi. Pastikan GPS aktif dan izin lokasi diberikan."
          );
          setIsGettingLocation(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );
    } else {
      toast.error("Browser Anda tidak mendukung geolokasi");
      setIsGettingLocation(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!mapRef.current) {
      const map = L.map("location-picker").setView([-7.9666, 112.6326], 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      map.on("click", (e) => {
        const { lat, lng } = e.latlng;
        onSelectLocation(lat, lng);
      });

      mapRef.current = map;
    }

    if (coordinates.latitude && coordinates.longitude) {
      const latLng = L.latLng(coordinates.latitude, coordinates.longitude);

      if (markerRef.current) {
        markerRef.current.setLatLng(latLng);
      } else {
        markerRef.current = L.marker(latLng).addTo(mapRef.current!);
      }

      mapRef.current?.setView(latLng);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [coordinates, onSelectLocation]);

  return (
    <div className="relative">
      <div
        id="location-picker"
        className="w-full h-[300px] sm:h-[400px] rounded-lg overflow-hidden border border-gray-200"
      />

      <button
        onClick={getCurrentLocation}
        disabled={isGettingLocation}
        className="absolute top-4 right-4 z-[1000] bg-white p-2 rounded-lg shadow-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed hidden sm:flex items-center gap-2"
      >
        <FiCrosshair className="w-5 h-5 text-red-600" />
        <span className="text-sm font-medium">
          {isGettingLocation ? "Mencari Lokasi..." : "Gunakan Lokasi Saya"}
        </span>
      </button>

      <button
        onClick={getCurrentLocation}
        disabled={isGettingLocation}
        className="absolute top-2 right-2 z-[1000] bg-white p-2 rounded-lg shadow-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex sm:hidden items-center justify-center"
      >
        <FiCrosshair className="w-4 h-4 text-red-600" />
      </button>

      <div className="sm:hidden mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800 mb-2">
          📍 <strong>Cara memilih lokasi:</strong>
        </p>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Ketuk tombol 🎯 untuk gunakan lokasi saat ini</li>
          <li>• Atau ketuk langsung di peta untuk pilih lokasi</li>
          <li>• Geser peta untuk melihat area lain</li>
        </ul>
      </div>

      {coordinates.latitude && coordinates.longitude && (
        <div className="sm:hidden mt-3 p-2 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600">
            <strong>Lokasi Terpilih:</strong>
          </p>
          <p className="text-xs text-gray-500">
            Lat: {coordinates.latitude.toFixed(6)}, Lng:{" "}
            {coordinates.longitude.toFixed(6)}
          </p>
        </div>
      )}
    </div>
  );
}
