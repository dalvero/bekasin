"use client";

import { useState } from "react";
import { FiLoader, FiMapPin } from "react-icons/fi";

interface LocationInputProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  initialLat?: number;
  initialLng?: number;
}

export default function LocationInput({
  onLocationSelect,
  initialLat,
  initialLng,
}: LocationInputProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [latitude, setLatitude] = useState<number | undefined>(initialLat);
  const [longitude, setLongitude] = useState<number | undefined>(initialLng);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation tidak didukung di browser Anda");
      return;
    }

    setIsLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLatitude(latitude);
        setLongitude(longitude);

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          onLocationSelect(latitude, longitude, data.display_name);
        } catch (error) {
          console.error("Error getting address:", error);
          onLocationSelect(latitude, longitude, "Location selected");
        }

        setIsLoading(false);
      },
      (error) => {
        console.error("Error getting location:", error);
        alert(
          "Gagal mendapatkan lokasi. Pastikan Anda mengizinkan akses lokasi."
        );
        setIsLoading(false);
      }
    );
  };

  const handleManualInput = () => {
    if (latitude && longitude) {
      fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      )
        .then((res) => res.json())
        .then((data) => {
          onLocationSelect(latitude, longitude, data.display_name);
        })
        .catch(() => {
          onLocationSelect(latitude, longitude, "Location selected");
        });
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="latitude"
            className="block text-sm font-medium text-gray-700"
          >
            Latitude
          </label>
          <input
            type="number"
            id="latitude"
            step="any"
            value={latitude || ""}
            onChange={(e) => {
              const value = e.target.value
                ? parseFloat(e.target.value)
                : undefined;
              setLatitude(value);
              if (value && longitude) {
                handleManualInput();
              }
            }}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
            placeholder="-6.2088"
          />
        </div>
        <div>
          <label
            htmlFor="longitude"
            className="block text-sm font-medium text-gray-700"
          >
            Longitude
          </label>
          <input
            type="number"
            id="longitude"
            step="any"
            value={longitude || ""}
            onChange={(e) => {
              const value = e.target.value
                ? parseFloat(e.target.value)
                : undefined;
              setLongitude(value);
              if (latitude && value) {
                handleManualInput();
              }
            }}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
            placeholder="106.8456"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleGetLocation}
        disabled={isLoading}
        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed w-full justify-center"
      >
        {isLoading ? (
          <>
            <FiLoader className="animate-spin -ml-1 mr-2 h-5 w-5" />
            Mengakses Lokasi...
          </>
        ) : (
          <>
            <FiMapPin className="-ml-1 mr-2 h-5 w-5" />
            Gunakan Lokasi Saat Ini
          </>
        )}
      </button>

      <p className="text-sm text-gray-500 text-center">
        Anda dapat mengisi koordinat secara manual atau menggunakan lokasi saat
        ini
      </p>
    </div>
  );
}
