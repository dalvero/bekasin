import { useEffect, useRef } from "react";
import L from "leaflet";
import RoutingManager, { routeInfoStyles } from "@/app/maps/utils/routingUtils";

export interface UseRoutingProps {
  map: L.Map | null;
  enabled?: boolean;
}

export interface UseRoutingReturn {
  showRoute: (
    lat: number,
    lng: number,
    destinationName: string
  ) => Promise<void>;
  clearRoute: () => void;
  updateUserLocation: (lat: number, lng: number) => void;
  getCurrentUserLocation: () => [number, number] | null;
  isRoutingEnabled: boolean;
}

export const useRouting = ({
  map,
  enabled = true,
}: UseRoutingProps): UseRoutingReturn => {
  const routingManagerRef = useRef<RoutingManager | null>(null);
  const stylesInjectedRef = useRef<boolean>(false);

  // Inisialisasi routing manager saat peta siap
  useEffect(() => {
    if (!map || !enabled) {
      return;
    }

    // Sisipkan CSS untuk marker info rute (sekali saja)
    if (!stylesInjectedRef.current) {
      const styleElement = document.createElement("style");
      styleElement.textContent = routeInfoStyles;
      document.head.appendChild(styleElement);
      stylesInjectedRef.current = true;
    }

    // Buat routing manager
    routingManagerRef.current = new RoutingManager(map);

    // Fungsi cleanup
    return () => {
      if (routingManagerRef.current) {
        routingManagerRef.current.destroy();
        routingManagerRef.current = null;
      }
    };
  }, [map, enabled]);

  // Fungsi tampilkan rute
  const showRoute = async (
    lat: number,
    lng: number,
    destinationName: string
  ): Promise<void> => {
    if (!routingManagerRef.current) {
      throw new Error("Routing manager not initialized");
    }

    try {
      await routingManagerRef.current.showRoute(lat, lng, destinationName);
    } catch (error) {
      console.error("Error showing route:", error);
      throw error;
    }
  };

  // Fungsi hapus rute
  const clearRoute = (): void => {
    if (routingManagerRef.current) {
      routingManagerRef.current.clearRoute();
    }
  };

  // Fungsi perbarui lokasi pengguna
  const updateUserLocation = (lat: number, lng: number): void => {
    if (routingManagerRef.current) {
      routingManagerRef.current.updateUserLocation(lat, lng);
    }
  };

  // Fungsi ambil lokasi pengguna saat ini
  const getCurrentUserLocation = (): [number, number] | null => {
    if (routingManagerRef.current) {
      return routingManagerRef.current.getCurrentUserLocation();
    }
    return null;
  };

  return {
    showRoute,
    clearRoute,
    updateUserLocation,
    getCurrentUserLocation,
    isRoutingEnabled: enabled && !!routingManagerRef.current,
  };
};
