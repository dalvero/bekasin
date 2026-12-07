/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import dynamic from "next/dynamic";
import { FiLoader, FiImage } from "react-icons/fi";

// Import Map component dynamically to avoid SSR issues
const Map = dynamic(() => import("./components/Map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] bg-gray-100 animate-pulse rounded-lg"></div>
  ),
});

const LocationInput = dynamic(() => import("./components/LocationInput"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] bg-gray-100 animate-pulse rounded-lg"></div>
  ),
});

interface RegistrationForm {
  businessName: string;
  description: string;
  expertise: string[];
  location: string;
  latitude: number;
  longitude: number;
  phoneNumber: string;
  email: string;
  address: string;
  instagram?: string;
  facebook?: string;
  website?: string;
}

export default function RegisterMitraPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [form, setForm] = useState<RegistrationForm>({
    businessName: "",
    description: "",
    expertise: [],
    location: "",
    latitude: 0,
    longitude: 0,
    phoneNumber: "",
    email: "",
    address: "",
  });
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const handleExpertiseChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const expertise = e.target.value.split(",").map((item) => item.trim());
    setForm((prev) => ({ ...prev, expertise }));
  };

  const handleLocationSelect = (lat: number, lng: number, address: string) => {
    setLatitude(lat);
    setLongitude(lng);
    setLocation(address);
    setForm((prev) => ({
      ...prev,
      location: address,
      latitude: lat,
      longitude: lng,
    }));
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "banner"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes("image/")) {
      toast.error("Hanya file gambar yang diperbolehkan");
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error("Ukuran file terlalu besar. Maksimal 5MB");
      return;
    }

    const loadingToast = toast.loading("Mengunggah gambar...");

    try {
      const response = await fetch(
        `/api/upload?folder=partners/profiles&filename=${encodeURIComponent(file.name)}`,
        {
          method: "POST",
          body: file,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal mengunggah gambar");
      }

      setForm((prev) => ({
        ...prev,
        [type === "avatar" ? "avatarUrl" : "bannerUrl"]: data.url,
      }));
      toast.success("Gambar berhasil diunggah!");
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error(
        error instanceof Error ? error.message : "Gagal mengunggah gambar"
      );
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate coordinates
    if (!latitude || !longitude) {
      toast.error("Silakan pilih lokasi");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/partner/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          location,
          latitude,
          longitude,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal mendaftar sebagai mitra");
      }

      toast.success("Pendaftaran berhasil! Menunggu verifikasi admin.");
      router.push("/");
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(
        error instanceof Error ? error.message : "Gagal mendaftar sebagai mitra"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 pt-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">
              Daftar Sebagai Mitra Kreatif
            </h1>
            <p className="mt-2 text-gray-600">
              Bergabunglah dengan komunitas kreatif kami dan pamerkan
              karya-karya terbaik Anda
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Business Name */}
            <div>
              <label
                htmlFor="businessName"
                className="block text-sm font-medium text-gray-700"
              >
                Nama Usaha/Brand
              </label>
              <input
                type="text"
                id="businessName"
                required
                value={form.businessName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, businessName: e.target.value }))
                }
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                placeholder="Nama usaha atau brand Anda"
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700"
              >
                Deskripsi
              </label>
              <textarea
                id="description"
                required
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                rows={4}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                placeholder="Ceritakan tentang usaha/brand Anda"
              />
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="address"
                className="block text-sm font-medium text-gray-700"
              >
                Alamat Lengkap
              </label>
              <textarea
                id="address"
                required
                value={form.address}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                placeholder="Alamat lengkap usaha Anda"
              />
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="phoneNumber"
                className="block text-sm font-medium text-gray-700"
              >
                Nomor Telepon
              </label>
              <input
                type="tel"
                id="phoneNumber"
                required
                value={form.phoneNumber}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    phoneNumber: e.target.value,
                  }))
                }
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                placeholder="081234567890"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email Bisnis
              </label>
              <input
                type="email"
                id="email"
                required
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                placeholder="business@example.com"
              />
            </div>

            {/* Expertise */}
            <div>
              <label
                htmlFor="expertise"
                className="block text-sm font-medium text-gray-700"
              >
                Keahlian (pisahkan dengan koma)
              </label>
              <input
                type="text"
                id="expertise"
                required
                value={form.expertise.join(", ")}
                onChange={handleExpertiseChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                placeholder="Fotografi, Desain Grafis, Videografi"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lokasi
              </label>
              <LocationInput
                onLocationSelect={handleLocationSelect}
                initialLat={latitude || undefined}
                initialLng={longitude || undefined}
              />
            </div>

            {/* Social Media - Optional */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="instagram"
                  className="block text-sm font-medium text-gray-700"
                >
                  Instagram (opsional)
                </label>
                <input
                  type="text"
                  id="instagram"
                  value={form.instagram || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      instagram: e.target.value || "-",
                    }))
                  }
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                  placeholder="@username atau biarkan kosong"
                />
              </div>

              <div>
                <label
                  htmlFor="facebook"
                  className="block text-sm font-medium text-gray-700"
                >
                  Facebook (opsional)
                </label>
                <input
                  type="text"
                  id="facebook"
                  value={form.facebook || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      facebook: e.target.value || "-",
                    }))
                  }
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                  placeholder="facebook.com/page atau biarkan kosong"
                />
              </div>

              <div>
                <label
                  htmlFor="website"
                  className="block text-sm font-medium text-gray-700"
                >
                  Website (opsional)
                </label>
                <input
                  type="url"
                  id="website"
                  value={form.website || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      website: e.target.value || "-",
                    }))
                  }
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
                  placeholder="https://example.com atau biarkan kosong"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Mendaftar...
                  </>
                ) : (
                  "Daftar Sebagai Mitra"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Map Modal */}
      {showMap && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity"
              aria-hidden="true"
              onClick={() => setShowMap(false)}
            >
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <Map onLocationSelect={handleLocationSelect} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
