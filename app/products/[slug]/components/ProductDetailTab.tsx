/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
// app/products/[slug]/components/ProductDetailTab.tsx
import { useState, useCallback, useEffect } from "react";
import {
  FaInfoCircle,
  FaStore,
  FaComment,
  FaShippingFast,
  FaMapMarkedAlt,
} from "react-icons/fa";
import { LocateFixed } from "lucide-react";
import ProductReviewsSection from "@/app/products/[slug]/components/ProductReviewsSection";
import SingleLocationMap from "@/app/components/maps/SingleLocationMap";
import { ProductData } from "@/types";

interface ProductDetailTabsProps {
  product: Pick<
    ProductData,
    | "id"
    | "description"
    | "reasonForSelling"
    | "defects"
    | "condition"
    | "category"
    | "subcategory"
    | "brand"
    | "yearOfPurchase"
    | "usageDuration"
    | "stock"
    | "views"
    | "updatedAt"
    | "rating"
    | "reviewCount"
    | "reviewsData"
    | "locationCity"
    | "locationProvince"
    | "meetupAvailable"
    | "store"
  >;
  className?: string;
}

const ProductDetailTabs = ({
  product,
  className = "",
}: ProductDetailTabsProps) => {
  const [activeTab, setActiveTab] = useState<string>("detail");
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [userMarker, setUserMarker] = useState<any>(null);
  const [locationError, setLocationError] = useState<string>("");

  const storeLocationCity = product.store?.locationCity;
  const storeLatitude = product.store?.latitude;
  const storeLongitude = product.store?.longitude;

  // Helper function untuk mendapatkan map instance
  const getMapInstance = useCallback((): Promise<any> => {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const maxAttempts = 20;

      const checkMap = () => {
        attempts++;

        if (mapInstance) {
          resolve(mapInstance);
          return;
        }

        if (typeof window !== "undefined" && (window as any).currentMapRef) {
          const map = (window as any).currentMapRef;
          setMapInstance(map);
          resolve(map);
          return;
        }

        if (attempts >= maxAttempts) {
          reject(
            new Error("Map instance tidak ditemukan setelah beberapa percobaan")
          );
          return;
        }

        setTimeout(checkMap, 200);
      };

      checkMap();
    });
  }, [mapInstance]);

  // Fungsi untuk menghitung jarak antara dua titik (dalam km)
  const calculateDistance = useCallback(
    (lat1: number, lng1: number, lat2: number, lng2: number): number => {
      const R = 6371;
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLng = ((lng2 - lng1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    },
    []
  );

  // Setup map callback untuk menerima map instance dari SingleLocationMap
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).setMapCallback = (map: any) => {
        console.log("Map instance received:", map);
        setMapInstance(map);
        (window as any).currentMapRef = map;
      };
    }

    return () => {
      if (typeof window !== "undefined") {
        delete (window as any).setMapCallback;
      }
    };
  }, []);

  const handleGetUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation tidak didukung di browser ini.");
      return;
    }

    setIsGettingLocation(true);
    setLocationError("");

    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 300000,
    };

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const userPos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          console.log("User location obtained:", userPos);
          setUserLocation(userPos);

          try {
            const map = await getMapInstance();

            if (!window.L) {
              throw new Error("Leaflet library not loaded");
            }

            // Hapus marker user sebelumnya jika ada
            if (userMarker) {
              map.removeLayer(userMarker);
            }

            // Buat custom icon untuk user location
            const userIcon = (window.L as any).divIcon({
              className: "user-location-marker",
              html: `
                <div style="
                  background: #4285f4; 
                  width: 16px; 
                  height: 16px; 
                  border-radius: 50%; 
                  border: 3px solid white; 
                  box-shadow: 0 0 10px rgba(66,133,244,0.6);
                  position: relative;
                ">
                  <div style="
                    position: absolute;
                    top: -10px;
                    left: -10px;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    background: rgba(66,133,244,0.2);
                    animation: pulse 2s infinite;
                  "></div>
                </div>
                <style>
                  @keyframes pulse {
                    0% { transform: scale(0.8); opacity: 1; }
                    100% { transform: scale(2); opacity: 0; }
                  }
                </style>
              `,
              iconSize: [22, 22],
              iconAnchor: [11, 11],
            });

            // Tambah marker user baru
            const newUserMarker = (window.L as any)
              .marker([userPos.lat, userPos.lng], {
                icon: userIcon,
                zIndexOffset: 1000,
              })
              .addTo(map);

            // Hitung jarak ke toko
            let distanceText = "";
            if (storeLatitude && storeLongitude) {
              const distance = calculateDistance(
                userPos.lat,
                userPos.lng,
                storeLatitude,
                storeLongitude
              );
              distanceText = `<br><small>📏 Jarak ke toko: ~${distance.toFixed(1)} km</small>`;
            }

            newUserMarker
              .bindPopup(
                `
              <div style="text-align: center;">
                <strong>📍 Lokasi Anda</strong><br>
                <small>${userPos.lat.toFixed(6)}, ${userPos.lng.toFixed(6)}</small>
                ${distanceText}
              </div>
            `
              )
              .openPopup();

            setUserMarker(newUserMarker);

            // Zoom ke lokasi user dengan animasi yang smooth
            map.flyTo([userPos.lat, userPos.lng], 16, {
              animate: true,
              duration: 2,
              easeLinearity: 0.1,
            });

            setLocationError("");
          } catch (mapError) {
            console.error("Error accessing map:", mapError);
            setLocationError(
              "Gagal mengakses peta. Silakan muat ulang halaman."
            );
          }
        } catch (error) {
          console.error("Error processing location:", error);
          setLocationError("Gagal memproses lokasi.");
        } finally {
          setIsGettingLocation(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        let errorMessage = "Gagal mendapatkan lokasi. ";

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage +=
              "Izin lokasi ditolak. Silakan aktifkan di pengaturan browser dan muat ulang halaman.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage +=
              "Informasi lokasi tidak tersedia. Pastikan GPS aktif.";
            break;
          case error.TIMEOUT:
            errorMessage += "Permintaan lokasi timeout. Silakan coba lagi.";
            break;
          default:
            errorMessage += "Terjadi kesalahan yang tidak diketahui.";
            break;
        }

        setLocationError(errorMessage);
        setIsGettingLocation(false);
      },
      options
    );
  }, [
    getMapInstance,
    userMarker,
    storeLatitude,
    storeLongitude,
    calculateDistance,
  ]);

  // Cleanup saat component unmount atau tab berubah
  useEffect(() => {
    return () => {
      if (userMarker && mapInstance) {
        try {
          // Hapus radius circle jika ada (tapi sekarang tidak ada radiusCircle yang dibuat)
          // Hanya hapus marker user
          mapInstance.removeLayer(userMarker);
        } catch (error) {
          console.log("Error cleaning up user marker:", error);
        }
      }
    };
  }, [userMarker, mapInstance]);

  const TABS = [
    { key: "detail", label: "Detail Produk", icon: <FaInfoCircle /> },
    { key: "spesifikasi", label: "Spesifikasi", icon: <FaStore /> },
    ...(storeLatitude && storeLongitude
      ? [{ key: "lokasi", label: "Lokasi Penjual", icon: <FaMapMarkedAlt /> }]
      : []),
    {
      key: "ulasan",
      label: `Ulasan (${product.reviewCount || 0})`,
      icon: <FaComment />,
    },
    { key: "pengiriman", label: "Info Pengiriman", icon: <FaShippingFast /> },
  ];

  return (
    <div
      className={`mt-6 sm:mt-8 lg:mt-10 bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-md ${className}`}
    >
      <div className="border-b border-gray-200 mb-4 sm:mb-6">
        <nav className="-mb-px flex space-x-1 sm:space-x-2 lg:space-x-4 overflow-x-auto pb-px scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              aria-current={activeTab === tab.key ? "page" : undefined}
              className={`whitespace-nowrap flex items-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 lg:px-4 border-b-2 text-xs sm:text-sm font-medium transition-colors rounded-t-md min-w-fit
                ${
                  activeTab === tab.key
                    ? "border-blue-500 text-blue-600 bg-blue-50"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                }`}
            >
              <span className="text-xs sm:text-sm">{tab.icon}</span>
              <span className="text-xs sm:text-sm">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="min-h-[200px]">
        {activeTab === "detail" && (
          <article className="prose prose-sm sm:prose-base max-w-none text-gray-700">
            <h3 className="text-base sm:text-lg font-semibold mb-3 text-gray-800">
              Deskripsi Produk
            </h3>
            <div
              className="text-sm sm:text-base leading-relaxed"
              dangerouslySetInnerHTML={{
                __html: product.description?.replace(/\n/g, "<br />") || "",
              }}
            />
            {product.reasonForSelling && (
              <div className="mt-4 sm:mt-6">
                <h4 className="text-sm sm:text-base font-semibold mb-2 text-gray-800">
                  Alasan Dijual:
                </h4>
                <p className="text-sm sm:text-base text-gray-600">
                  {product.reasonForSelling}
                </p>
              </div>
            )}
            {product.defects && (
              <div className="mt-4 sm:mt-6">
                <h4 className="text-sm sm:text-base font-semibold mb-2 text-gray-800">
                  Kekurangan/Cacat:
                </h4>
                <p className="text-sm sm:text-base text-gray-600">
                  {product.defects}
                </p>
              </div>
            )}
          </article>
        )}

        {activeTab === "spesifikasi" && (
          <div className="text-sm text-gray-700 space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-800">
              Spesifikasi Lengkap
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 sm:gap-y-3">
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                <strong className="text-xs sm:text-sm text-gray-600">
                  Kondisi:
                </strong>
                <p className="text-sm sm:text-base text-gray-800 capitalize mt-1">
                  {product.condition?.replace(/_/g, " ")?.toLowerCase() ||
                    "N/A"}
                </p>
              </div>
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                <strong className="text-xs sm:text-sm text-gray-600">
                  Kategori:
                </strong>
                <p className="text-sm sm:text-base text-gray-800 mt-1">
                  {product.category}
                </p>
              </div>
              {product.subcategory && (
                <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                  <strong className="text-xs sm:text-sm text-gray-600">
                    Sub-Kategori:
                  </strong>
                  <p className="text-sm sm:text-base text-gray-800 mt-1">
                    {product.subcategory}
                  </p>
                </div>
              )}
              {product.brand && (
                <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                  <strong className="text-xs sm:text-sm text-gray-600">
                    Merek:
                  </strong>
                  <p className="text-sm sm:text-base text-gray-800 mt-1">
                    {product.brand}
                  </p>
                </div>
              )}
              {product.yearOfPurchase && (
                <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                  <strong className="text-xs sm:text-sm text-gray-600">
                    Tahun Pembelian:
                  </strong>
                  <p className="text-sm sm:text-base text-gray-800 mt-1">
                    {product.yearOfPurchase}
                  </p>
                </div>
              )}
              {product.usageDuration && (
                <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                  <strong className="text-xs sm:text-sm text-gray-600">
                    Lama Pemakaian:
                  </strong>
                  <p className="text-sm sm:text-base text-gray-800 mt-1">
                    {product.usageDuration}
                  </p>
                </div>
              )}
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                <strong className="text-xs sm:text-sm text-gray-600">
                  Stok:
                </strong>
                <p className="text-sm sm:text-base text-gray-800 mt-1">
                  {product.stock}
                </p>
              </div>
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                <strong className="text-xs sm:text-sm text-gray-600">
                  Dilihat:
                </strong>
                <p className="text-sm sm:text-base text-gray-800 mt-1">
                  {product.views} kali
                </p>
              </div>
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                <strong className="text-xs sm:text-sm text-gray-600">
                  Terakhir Update:
                </strong>
                <p className="text-sm sm:text-base text-gray-800 mt-1">
                  {new Date(product.updatedAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* --- KONTEN TAB LOKASI PENJUAL (SIMPLIFIED) --- */}
        {activeTab === "lokasi" && (
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-gray-800">
              Lokasi Penjual
            </h3>

            {storeLocationCity && (
              <p className="text-sm sm:text-base text-gray-700 mb-4 bg-blue-50 p-3 rounded-md">
                📍 Perkiraan lokasi:{" "}
                <span className="font-medium">{storeLocationCity}</span>
              </p>
            )}

            {/* Error Display */}
            {locationError && (
              <div className="bg-red-50 border border-red-200 p-3 rounded-md mb-4">
                <p className="text-sm text-red-800">❌ {locationError}</p>
              </div>
            )}

            {/* Map Container with Location Button */}
            <div className="relative h-64 sm:h-80 lg:h-96 w-full rounded-lg overflow-hidden border border-gray-200">
              {storeLatitude && storeLongitude && (
                <SingleLocationMap
                  centerLat={storeLatitude}
                  centerLng={storeLongitude}
                  markerLat={storeLatitude}
                  markerLng={storeLongitude}
                  zoom={15}
                  popupText={`🏪 ${product.store?.name || "Lokasi Penjual"}`}
                />
              )}

              {/* Floating Location Button */}
              <button
                onClick={handleGetUserLocation}
                disabled={isGettingLocation}
                className={`absolute bottom-4 right-4 z-[1000] flex items-center justify-center w-12 h-12 rounded-full shadow-lg transition-all duration-300 ${
                  isGettingLocation
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-white hover:bg-blue-100 hover:scale-102"
                } text-blue`}
                title="Cari Lokasi Saya"
              >
                <LocateFixed
                  className={`text-lg ${isGettingLocation ? "animate-spin" : ""}`}
                  size={20}
                />
              </button>
            </div>

            {/* Map Disclaimer */}
            <div className="text-xs sm:text-sm text-gray-500 mt-2 sm:mt-3 bg-yellow-50 border border-yellow-200 p-2 sm:p-3 rounded-md">
              <p className="mb-1">
                ⚠️ <strong>Penting:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>
                  Peta menunjukkan perkiraan lokasi penjual, bukan alamat eksak
                </li>
                <li>
                  Untuk alamat detail, hubungi penjual jika produk mendukung COD
                </li>
                <li>
                  Klik tombol 📍 di pojok kanan bawah untuk melihat lokasi Anda
                </li>
                <li>
                  Gunakan aplikasi navigasi untuk rute perjalanan yang akurat
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === "ulasan" && product && (
          <ProductReviewsSection
            averageRating={product.rating}
            reviewCount={product.reviewCount}
            reviewsData={product.reviewsData}
            productId={product.id}
          />
        )}

        {activeTab === "pengiriman" && (
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-gray-800">
              Informasi Pengiriman
            </h3>
            <div className="bg-gray-50 p-3 sm:p-4 rounded-md space-y-2 sm:space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <strong className="text-sm sm:text-base text-gray-700">
                  Lokasi Produk:
                </strong>
                <span className="text-sm sm:text-base text-gray-600">
                  {product.locationCity || "N/A"},{" "}
                  {product.locationProvince || "N/A"}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <strong className="text-sm sm:text-base text-gray-700">
                  Opsi Meetup/COD:
                </strong>
                <span
                  className={`text-xs px-2 py-1 rounded-full  sm:text-sm font-medium ${
                    product.meetupAvailable
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {product.meetupAvailable
                    ? "✅ Tersedia"
                    : "❌ Tidak Tersedia"}
                </span>
              </div>
            </div>
            <div className="bg-blue-50 p-3 sm:p-4 rounded-md">
              <p className="text-sm sm:text-base text-blue-800">
                📦 Estimasi pengiriman dan pilihan kurir akan ditampilkan saat
                checkout.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailTabs;
