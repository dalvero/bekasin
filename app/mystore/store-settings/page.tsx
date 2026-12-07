"use client";

import { useState, useEffect, FormEvent, ChangeEvent, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  FiSave,
  FiLoader,
  FiImage,
  FiMapPin,
  FiPhone,
  FiMail,
  FiGlobe,
  FiAlertCircle,
  FiCheckCircle,
  FiMap,
  FiX,
} from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";
import type {
  StoreProfileData,
  StoreSettingsFormData,
  UploadingImageFile,
} from "@/types";

// Type definitions for Leaflet
type LeafletType = typeof import("leaflet");
type LeafletMap = import("leaflet").Map;
type LeafletMarker = import("leaflet").Marker;
type LeafletMouseEvent = import("leaflet").LeafletMouseEvent;

export default function StoreSettingsPage() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/login?callbackUrl=/mystore/store-settings");
    },
  });

  const [initialLoading, setInitialLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const [showMap, setShowMap] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([
    -6.2088, 106.8456,
  ]); // Default to Jakarta
  const [markerPosition, setMarkerPosition] = useState<[number, number] | null>(
    null
  );
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [L, setL] = useState<LeafletType | null>(null);
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [marker, setMarker] = useState<LeafletMarker | null>(null);

  const initialFormData = useMemo(
    () =>
      ({
        storeName: "",
        slug: "",
        description: "",
        location: "",
        contactPhone: "",
        contactEmail: "",
        latitude: null,
        longitude: null,
      }) as StoreSettingsFormData,
    []
  );

  const [formData, setFormData] =
    useState<StoreSettingsFormData>(initialFormData);

  const [currentLogoUrl, setCurrentLogoUrl] = useState<string | null>(null);
  const [currentBannerUrl, setCurrentBannerUrl] = useState<string | null>(null);

  const [logoFileToUpload, setLogoFileToUpload] =
    useState<UploadingImageFile | null>(null);
  const [bannerFileToUpload, setBannerFileToUpload] =
    useState<UploadingImageFile | null>(null);

  // Function to generate default slug - defined outside useEffect to avoid dependency issues
  const generateDefaultSlug = (name: string, userIdSuffix: string) => {
    if (!name) return "";
    return (
      name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "") +
      (userIdSuffix ? `-${userIdSuffix.substring(0, 4)}` : "")
    );
  };

  // Import Leaflet dynamically when map is shown
  useEffect(() => {
    if (showMap && !L) {
      import("leaflet").then((leaflet) => {
        setL(leaflet);
      });
    }
  }, [showMap, L]);

  // Function to initialize map
  const initializeMap = () => {
    if (!showMap || !L) return;

    // Create map if it doesn't exist
    if (!map) {
      // Small delay to ensure container is ready
      setTimeout(() => {
        try {
          const mapContainer = document.getElementById("map");
          if (!mapContainer) {
            console.error("Map container not found");
            return;
          }

          const customIcon = L.icon({
            iconUrl: "/marker/store.svg",
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            popupAnchor: [0, -40],
          });

          const mapInstance = L.map("map", {
            zoomControl: true,
            scrollWheelZoom: true,
            dragging: true,
          }).setView(mapCenter, 13);

          // Add tile layer with better styling
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution:
              '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 19,
            minZoom: 3,
          }).addTo(mapInstance);

          // Add click handler
          mapInstance.on("click", (e: LeafletMouseEvent) => {
            const { lat, lng } = e.latlng;
            setMarkerPosition([lat, lng]);
            setFormData((prev) => ({
              ...prev,
              latitude: lat,
              longitude: lng,
            }));

            // Update marker
            if (marker) {
              marker.setLatLng([lat, lng]);
            } else {
              const newMarker = L.marker([lat, lng], { icon: customIcon })
                .bindPopup("Lokasi Toko")
                .addTo(mapInstance);
              setMarker(newMarker);
            }
          });

          setMap(mapInstance);

          // Add initial marker if coordinates exist
          if (markerPosition) {
            const initialMarker = L.marker(markerPosition, { icon: customIcon })
              .bindPopup("Lokasi Toko")
              .addTo(mapInstance);
            setMarker(initialMarker);
          }

          // Force a resize to ensure map renders correctly
          setTimeout(() => {
            mapInstance.invalidateSize();
          }, 100);
        } catch (error) {
          console.error("Error initializing map:", error);
          setError("Gagal menginisialisasi peta. Silakan coba lagi.");
        }
      }, 100);
    }
  };

  // Cleanup map when modal closes
  useEffect(() => {
    if (!showMap && map) {
      map.remove();
      setMap(null);
      setMarker(null);
    }
  }, [showMap, map]);

  // Initialize map when modal opens and Leaflet is loaded
  useEffect(() => {
    if (showMap && L) {
      // Small delay to ensure DOM is ready
      setTimeout(initializeMap, 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showMap, L]);

  // Function to get current location with better error handling
  const getCurrentLocation = () => {
    if (!L) return;

    setIsLoadingLocation(true);
    setError(null); // Clear any previous errors

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setMapCenter([lat, lng]);
          setMarkerPosition([lat, lng]);
          setFormData((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lng,
          }));

          // Update map view if it exists
          if (map) {
            map.setView([lat, lng], 15); // Zoom level 15 for better detail
            if (marker) {
              marker.setLatLng([lat, lng]);
            } else {
              const customIcon = L.icon({
                iconUrl: "/marker/store.svg",
                iconSize: [40, 40],
                iconAnchor: [20, 40],
                popupAnchor: [0, -40],
              });

              const newMarker = L.marker([lat, lng], { icon: customIcon })
                .bindPopup("Lokasi Toko Saat Ini")
                .addTo(map)
                .openPopup();
              setMarker(newMarker);
            }
          }

          setIsLoadingLocation(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          let errorMessage = "Gagal mendapatkan lokasi saat ini. ";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage +=
                "Izin akses lokasi ditolak. Mohon izinkan akses lokasi di browser Anda.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += "Informasi lokasi tidak tersedia.";
              break;
            case error.TIMEOUT:
              errorMessage += "Waktu permintaan lokasi habis.";
              break;
            default:
              errorMessage += "Silakan pilih manual pada peta.";
          }
          setError(errorMessage);
          setIsLoadingLocation(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
        }
      );
    } else {
      setError(
        "Browser Anda tidak mendukung geolokasi. Silakan pilih lokasi manual pada peta."
      );
      setIsLoadingLocation(false);
    }
  };

  // Fetch data profil toko saat ini
  useEffect(() => {
    const fetchStoreProfile = async () => {
      if (sessionStatus !== "authenticated") return;

      setInitialLoading(true);
      setError(null);
      setValidationErrors({});

      try {
        const res = await fetch("/api/mystore/store-profile");

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(
            errData.error || `Gagal mengambil data profil toko (${res.status})`
          );
        }

        const data = (await res.json()) as StoreProfileData | null;

        if (data) {
          setFormData({
            storeName: data.storeName || session?.user?.name || "",
            slug: data.slug || "",
            description: data.description || "",
            location: data.location || "",
            contactPhone: data.contactInfo?.phone || "", // <-- GANTI DENGAN INI
            contactEmail: data.contactInfo?.email || "", // <-- DAN INI
            latitude: data.latitude || null,
            longitude: data.longitude || null,
          });
          // Set marker position if coordinates exist
          if (data.latitude && data.longitude) {
            setMarkerPosition([data.latitude, data.longitude]);
            setMapCenter([data.latitude, data.longitude]);
          }

          setCurrentLogoUrl(data.logoUrl || session?.user?.image || null);
          setCurrentBannerUrl(data.bannerUrl);
        } else {
          setFormData({
            ...initialFormData,
            storeName: session?.user?.name || "",
          });
          setCurrentLogoUrl(session?.user?.image || null);
        }
      } catch (err) {
        const error = err as Error;
        setError(error.message || "Gagal memuat data profil toko.");
        console.error("Fetch store profile error:", error);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchStoreProfile();
  }, [
    sessionStatus,
    session?.user?.name,
    session?.user?.image,
    initialFormData,
  ]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
    }

    // Auto-generate slug dari storeName jika slug kosong atau belum diubah manual
    if (
      name === "storeName" &&
      (!formData.slug ||
        formData.slug ===
          generateDefaultSlug(formData.storeName, session?.user?.id || ""))
    ) {
      const newSlug = generateDefaultSlug(value, session?.user?.id || "");
      setFormData((prev) => ({ ...prev, slug: newSlug }));
      if (validationErrors.slug)
        setValidationErrors((prev) => ({ ...prev, slug: undefined }));
    }
  };

  const handleFileSelect = (
    event: ChangeEvent<HTMLInputElement>,
    type: "logo" | "banner"
  ) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (file.size > (type === "banner" ? 5 * 1024 * 1024 : 2 * 1024 * 1024)) {
        // Banner 5MB, Logo 2MB
        alert(
          `Ukuran file ${type} maksimal ${type === "banner" ? "5MB" : "2MB"}.`
        );
        event.target.value = "";
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert("Format file tidak didukung (hanya JPG, PNG, WEBP).");
        event.target.value = "";
        return;
      }
      const fileData: UploadingImageFile = {
        id: `${file.name}-${Date.now()}`,
        file,
        isUploading: false,
        tempPreviewUrl: URL.createObjectURL(file),
      };
      if (type === "logo") {
        setLogoFileToUpload(fileData);
        setCurrentLogoUrl(null); // Hapus URL lama untuk memicu preview baru
        if (validationErrors.logoUrl)
          setValidationErrors((prev) => ({ ...prev, logoUrl: undefined }));
      } else {
        setBannerFileToUpload(fileData);
        setCurrentBannerUrl(null);
        if (validationErrors.bannerUrl)
          setValidationErrors((prev) => ({ ...prev, bannerUrl: undefined }));
      }
      event.target.value = "";
    }
  };

  const uploadImage = async (
    fileToUpload: UploadingImageFile | null,
    type: "logo" | "banner"
  ): Promise<string | null> => {
    if (!fileToUpload || fileToUpload.isUploading)
      return type === "logo" ? currentLogoUrl : currentBannerUrl;
    if (fileToUpload.error) {
      setError(
        `Gagal mengunggah ${type} sebelumnya. Pilih file baru atau coba lagi.`
      );
      return null;
    }
    const updateUploadingState = (
      updater: (prev: UploadingImageFile | null) => UploadingImageFile | null
    ) => {
      if (type === "logo") setLogoFileToUpload(updater);
      else setBannerFileToUpload(updater);
    };
    updateUploadingState((prev) =>
      prev ? { ...prev, isUploading: true, error: undefined } : null
    );

    try {
      const response = await fetch(
        `/api/upload?folder=stores&filename=${encodeURIComponent(fileToUpload.file.name)}`,
        {
          method: "POST",
          body: fileToUpload.file,
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.error || "Gagal unggah.");
      updateUploadingState((prev) =>
        prev ? { ...prev, isUploading: false } : null
      ); // Hapus dari uploading list jika sukses
      return result.url;
    } catch (uploadError) {
      console.error(`Upload ${type} error:`, uploadError);
      const error = uploadError as Error;
      updateUploadingState((prev) =>
        prev ? { ...prev, isUploading: false, error: error.message } : null
      );
      setError(`Gagal mengunggah ${type}: ${error.message}`);
      return null;
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      isSubmitting ||
      logoFileToUpload?.isUploading ||
      bannerFileToUpload?.isUploading
    )
      return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    setValidationErrors({});

    // 1. Upload logo jika ada file baru
    let finalLogoUrl = currentLogoUrl;
    if (logoFileToUpload && !logoFileToUpload.error) {
      // Hanya upload jika ada file & tidak ada error sebelumnya
      const uploadedLogo = await uploadImage(logoFileToUpload, "logo");
      if (!uploadedLogo && logoFileToUpload.file) {
        // Jika upload gagal dan ada file yang dipilih
        setIsSubmitting(false);
        return;
      }
      finalLogoUrl = uploadedLogo;
      setLogoFileToUpload(null); // Reset setelah proses upload (sukses/gagal)
    }

    // 2. Upload banner jika ada file baru
    let finalBannerUrl = currentBannerUrl;
    if (bannerFileToUpload && !bannerFileToUpload.error) {
      const uploadedBanner = await uploadImage(bannerFileToUpload, "banner");
      if (!uploadedBanner && bannerFileToUpload.file) {
        setIsSubmitting(false);
        return;
      }
      finalBannerUrl = uploadedBanner;
      setBannerFileToUpload(null);
    }

    const payload: Partial<StoreProfileData> = {
      storeName: formData.storeName.trim(),
      slug: formData.slug
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, ""),
      description: formData.description.trim() || null,
      logoUrl: finalLogoUrl, // Bisa null jika user menghapus logo tanpa mengganti
      bannerUrl: finalBannerUrl, // Bisa null
      location: formData.location.trim() || null,
      latitude: formData.latitude,
      longitude: formData.longitude,
      contactInfo: {
        phone: formData.contactPhone.trim() || undefined,
        email: formData.contactEmail.trim() || undefined,
      },
    };
    if (!payload.contactInfo?.phone && !payload.contactInfo?.email) {
      payload.contactInfo = null; // Kirim null jika contactInfo kosong
    }

    try {
      const res = await fetch("/api/mystore/store-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (!res.ok) {
        if (res.status === 400 && result.details) {
          setValidationErrors(result.details);
          throw new Error(result.error || "Data tidak valid.");
        }
        if (res.status === 409 && result.details?.slug) {
          // Conflict untuk slug
          setValidationErrors({ slug: result.details.slug });
          throw new Error(result.error || "Slug toko sudah digunakan.");
        }
        throw new Error(
          result.error || `Gagal memperbarui profil toko (HTTP ${res.status})`
        );
      }

      setSuccess("Profil toko berhasil diperbarui!");
      // Update state lokal dengan data baru
      setCurrentLogoUrl(result.storeProfile?.logoUrl || null);
      setCurrentBannerUrl(result.storeProfile?.bannerUrl || null);

      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      const error = err as Error;
      setError(error.message || "Terjadi kesalahan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sessionStatus === "loading" || initialLoading) {
    /* ... Loading UI ... */
    return (
      <div className="p-6 text-center">
        <FiLoader className="animate-spin mx-auto text-2xl text-teal-500" />{" "}
        Memuat pengaturan toko...
      </div>
    );
  }
  if (session?.user?.role !== "SELLER") {
    /* ... Akses ditolak ... */
    return (
      <div className="p-6 text-center text-red-600">
        Akses ditolak. Hanya Penjual yang dapat mengatur toko.
      </div>
    );
  }

  const logoToPreview =
    logoFileToUpload?.tempPreviewUrl ||
    currentLogoUrl ||
    "/images/default-store-logo.png";
  const bannerToPreview =
    bannerFileToUpload?.tempPreviewUrl || currentBannerUrl; // Biarkan null jika tidak ada

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-teal-600 to-teal-700">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-white">Pengaturan Toko</h1>
              {formData.slug && (
                <Link
                  href={`/user/${formData.slug}`}
                  className="inline-flex items-center px-4 py-2 bg-white bg-opacity-20 rounded-md text-white hover:bg-opacity-30 transition-all"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FiGlobe className="mr-2 h-4 w-4" />
                  Lihat Toko
                </Link>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            {/* Alert Messages */}
            {error && (
              <div className="mb-6 flex items-center p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
                <FiAlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}
            {success && (
              <div className="mb-6 flex items-center p-4 bg-green-50 border border-green-200 rounded-md text-green-700">
                <FiCheckCircle className="h-5 w-5 mr-3 flex-shrink-0" />
                <p className="text-sm">{success}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Store Identity Section */}
              <div className="bg-gray-50 p-6 rounded-lg space-y-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Identitas Toko
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="storeName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Nama Toko <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="storeName"
                      name="storeName"
                      value={formData.storeName}
                      onChange={handleChange}
                      required
                      minLength={3}
                      maxLength={50}
                      className={`block w-full rounded-md shadow-sm ${
                        validationErrors.storeName
                          ? "border-red-300 focus:ring-red-500 focus:border-red-500"
                          : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                      }`}
                    />
                    {validationErrors.storeName && (
                      <p className="mt-1 text-sm text-red-600">
                        {validationErrors.storeName.join(", ")}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="slug"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Slug Toko <span className="text-red-500">*</span>
                    </label>
                    <div className="flex rounded-md shadow-sm">
                      <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                        bekasin.com/toko/
                      </span>
                      <input
                        type="text"
                        id="slug"
                        name="slug"
                        value={formData.slug}
                        onChange={handleChange}
                        required
                        minLength={3}
                        maxLength={60}
                        pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                        className={`flex-1 block w-full rounded-none rounded-r-md sm:text-sm ${
                          validationErrors.slug
                            ? "border-red-300 focus:ring-red-500 focus:border-red-500"
                            : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                        }`}
                      />
                    </div>
                    {validationErrors.slug && (
                      <p className="mt-1 text-sm text-red-600">
                        {validationErrors.slug.join(", ")}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Deskripsi Toko
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={1000}
                    className={`block w-full rounded-md shadow-sm ${
                      validationErrors.description
                        ? "border-red-300 focus:ring-red-500 focus:border-red-500"
                        : "border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                    }`}
                    placeholder="Ceritakan tentang tokomu, produk yang dijual, keunggulan, dll."
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    {formData.description.length}/1000 karakter
                  </p>
                </div>
              </div>

              {/* Store Media Section */}
              <div className="bg-gray-50 p-6 rounded-lg space-y-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Media Toko
                </h2>

                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Logo Toko
                  </label>
                  {/* DIUBAH: flex-col untuk mobile, md:flex-row untuk desktop */}
                  <div className="flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6">
                    <div className="w-32 h-32 rounded-full bg-gray-100 overflow-hidden relative shadow-md flex-shrink-0">
                      <Image
                        src={logoToPreview}
                        alt="Logo Toko"
                        fill
                        className="object-cover"
                        onError={(e) =>
                          (e.currentTarget.src =
                            "/images/default-store-logo.png")
                        }
                      />
                    </div>
                    {/* DIUBAH: text-center di mobile, md:text-left di desktop */}
                    <div className="space-y-2 text-center md:text-left">
                      <label
                        htmlFor="logoUrl-upload"
                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 cursor-pointer"
                      >
                        {logoFileToUpload?.file ? "Ganti Logo" : "Pilih Logo"}
                        <input
                          type="file"
                          id="logoUrl-upload"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleFileSelect(e, "logo")}
                          className="sr-only"
                        />
                      </label>
                      {currentLogoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentLogoUrl(null);
                            setFormData((prev) => ({ ...prev, logoUrl: "" }));
                          }}
                          className="ml-0 md:ml-4 text-sm text-red-600 hover:text-red-700"
                        >
                          Hapus Logo
                        </button>
                      )}
                      <p className="text-xs text-gray-500">
                        Format: JPG, PNG, atau WEBP. Maks. 2MB
                      </p>
                    </div>
                  </div>
                </div>

                {/* Banner Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Toko
                  </label>
                  <div className="space-y-4">
                    <div className="aspect-[16/9] md:aspect-[21/9] w-full rounded-lg bg-gray-100 overflow-hidden relative shadow-sm">
                      {bannerToPreview ? (
                        <Image
                          src={bannerToPreview}
                          alt="Banner Toko"
                          fill
                          className="object-cover"
                          onError={(e) =>
                            (e.currentTarget.src =
                              "/images/placeholder-banner.png")
                          }
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center text-gray-400">
                          <div className="text-center">
                            <FiImage className="mx-auto h-12 w-12" />
                            <p className="mt-2 text-sm">Belum ada banner</p>
                          </div>
                        </div>
                      )}
                    </div>
                    {/* DIUBAH: flex-wrap agar tombol bisa ke bawah jika tidak muat */}
                    <div className="flex items-center space-x-4 flex-wrap gap-y-2">
                      <label
                        htmlFor="bannerUrl-upload"
                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 cursor-pointer"
                      >
                        {bannerFileToUpload?.file
                          ? "Ganti Banner"
                          : "Pilih Banner"}
                        <input
                          type="file"
                          id="bannerUrl-upload"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleFileSelect(e, "banner")}
                          className="sr-only"
                        />
                      </label>
                      {currentBannerUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentBannerUrl(null);
                            setFormData((prev) => ({ ...prev, bannerUrl: "" }));
                          }}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          Hapus Banner
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      Rekomendasi aspek rasio: 16:9. Format: JPG, PNG, atau
                      WEBP. Maks. 5MB
                    </p>
                  </div>
                </div>
              </div>

              {/* Contact Information Section */}
              <div className="bg-gray-50 p-6 rounded-lg space-y-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Informasi Kontak
                </h2>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="location"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Lokasi Toko{" "}
                      <FiMapPin className="inline-block ml-1 text-gray-400" />
                    </label>
                    <div className="flex flex-col space-y-2">
                      <input
                        type="text"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        className="block w-full rounded-md shadow-sm border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                        placeholder="Contoh: Jakarta Selatan, DKI Jakarta"
                      />
                      {/* DIUBAH: flex-wrap agar tombol bisa ke bawah jika tidak muat */}
                      <div className="flex items-center space-x-2 flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setShowMap(true)}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                        >
                          <FiMap className="mr-2 h-4 w-4" />
                          Pilih di Peta
                        </button>
                        <button
                          type="button"
                          onClick={getCurrentLocation}
                          disabled={isLoadingLocation}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
                        >
                          {isLoadingLocation ? (
                            <FiLoader className="animate-spin mr-2 h-4 w-4" />
                          ) : (
                            <FiMapPin className="mr-2 h-4 w-4" />
                          )}
                          Gunakan Lokasi Saat Ini
                        </button>
                      </div>
                      {formData.latitude && formData.longitude && (
                        <p className="text-sm text-gray-500">
                          Koordinat: {formData.latitude.toFixed(6)},{" "}
                          {formData.longitude.toFixed(6)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="contactPhone"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Nomor Telepon{" "}
                        <FiPhone className="inline-block ml-1 text-gray-400" />
                      </label>
                      <input
                        type="tel"
                        id="contactPhone"
                        name="contactPhone"
                        value={formData.contactPhone}
                        onChange={handleChange}
                        className="block w-full rounded-md shadow-sm border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                        placeholder="0812xxxxxxxx"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contactEmail"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Email{" "}
                        <FiMail className="inline-block ml-1 text-gray-400" />
                      </label>
                      <input
                        type="email"
                        id="contactEmail"
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleChange}
                        className="block w-full rounded-md shadow-sm border-gray-300 focus:ring-teal-500 focus:border-teal-500"
                        placeholder="toko@email.com"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-6">
                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    initialLoading ||
                    logoFileToUpload?.isUploading ||
                    bannerFileToUpload?.isUploading
                  }
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <FiLoader className="animate-spin -ml-1 mr-2 h-5 w-5" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <FiSave className="-ml-1 mr-2 h-5 w-5" />
                      Simpan Perubahan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Map Modal with improved styling */}
      {showMap && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-0 md:p-4 backdrop-blur-xs">
          <div className="bg-white md:rounded-xl max-w-5xl w-full h-full max-h-screen md:h-[90vh] md:max-h-[90vh] flex flex-col shadow-[0_10px_25px_rgba(0,0,0,0.1)] overflow-hidden">
            <div className="p-4 md:px-6 border-b border-gray-200 flex justify-between items-center shrink-0">
              <h3 className="text-lg font-medium">Pilih Lokasi Toko</h3>
              <button
                onClick={() => setShowMap(false)}
                className="text-gray-400 hover:text-gray-500 focus:outline-none"
                aria-label="Tutup"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
            <div className="grow relative min-h-[300px]">
              <div id="map" className="w-full h-full"></div>
              <div className="absolute bottom-4 left-4 right-4 bg-white p-3 rounded-lg shadow-lg z-[1000] text-sm">
                <p className="text-gray-600">
                  <FiMapPin className="inline-block mr-2" />
                  Klik pada peta untuk memilih lokasi toko Anda
                </p>
              </div>
            </div>
            <div className="p-4 md:px-6 border-t border-gray-200 grid grid-cols-2 md:flex md:justify-end gap-3 bg-gray-50 shrink-0">
              <button
                type="button"
                onClick={() => setShowMap(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (markerPosition) {
                    setFormData((prev) => ({
                      ...prev,
                      latitude: markerPosition[0],
                      longitude: markerPosition[1],
                    }));
                  }
                  setShowMap(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-teal-600 border border-transparent rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                disabled={!markerPosition}
              >
                Pilih Lokasi Ini
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
