"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTimes,
  faSearch,
  faLocationArrow,
  faPlus,
  faArrowLeft,
  faMapMarkerAlt,
} from "@fortawesome/free-solid-svg-icons";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

export interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phoneNumber: string;
  fullAddress: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary: boolean;
}

interface LocationModalProps {
  isOpen: boolean;
  isLoggedIn: boolean;
  userId?: string;
  onClose: () => void;
  onOpenLogin: () => void;
  onSelectLocation: (location: string) => void;
}

export default function LocationModal({
  isOpen,
  isLoggedIn,
  userId,
  onClose,
  onOpenLogin,
  onSelectLocation,
}: LocationModalProps) {
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);

  const [locationSearch, setLocationSearch] = useState("");
  const [authNotice, setAuthNotice] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !isLoggedIn || !userId) return;

    const cached = getCache<SavedAddress[]>(userId, "addresses");
    if (cached) {
      setAddresses(cached);
    }

    const controller = new AbortController();
    (async () => {
      try {
        if (!cached) setIsLoadingAddresses(true);
        const res = await fetch("/api/profile/addresses", {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        const next: SavedAddress[] = data.addresses || [];
        setAddresses(next);
        setCache<SavedAddress[]>(userId, "addresses", next);
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          console.error("Error fetching addresses for modal:", err);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingAddresses(false);
      }
    })();

    return () => controller.abort();
  }, [isOpen, isLoggedIn, userId, getCache, setCache]);

  if (!isOpen) return null;

  const handleClose = () => {
    setAuthNotice(false);
    setLocationError(null);
    setIsAddingAddress(false);
    setFormError(null);
    onClose();
  };

  const handleSelect = (location: string) => {
    onSelectLocation(location);
    setLocationSearch("");
    handleClose();
  };

  const handleUseCurrentLocation = () => {
    if (!isLoggedIn) {
      setAuthNotice(true);
      return;
    }

    if (!navigator.geolocation) {
      setLocationError("Browser tidak mendukung geolokasi.");
      return;
    }

    setLocationError(null);
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=id`
          );
          if (!res.ok) throw new Error("Gagal mengambil nama lokasi.");
          const data = await res.json();
          const addr = data.address || {};
          const area =
            addr.city_district || addr.suburb || addr.village || addr.town;
          const city = addr.city || addr.county || addr.state;
          const label =
            [area, city].filter(Boolean).join(", ") ||
            data.display_name?.split(",").slice(0, 2).join(", ").trim() ||
            `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          handleSelect(label);
        } catch {
          setLocationError("Gagal menerjemahkan lokasi Anda. Coba lagi.");
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        setLocationError(
          "Tidak dapat mengakses lokasi. Pastikan izin lokasi browser aktif."
        );
      }
    );
  };

  const handleCreateAddress = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSavingAddress(true);
    setFormError(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      label: String(formData.get("label") || "").trim(),
      recipientName: String(formData.get("recipientName") || "").trim(),
      phoneNumber: String(formData.get("phoneNumber") || "").trim(),
      fullAddress: String(formData.get("fullAddress") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      province: String(formData.get("province") || "").trim(),
      postalCode: String(formData.get("postalCode") || "").trim(),
    };

    try {
      const res = await fetch("/api/profile/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menambahkan alamat.");
      }

      const created: SavedAddress = data.address;
      const nextAddresses = [created, ...addresses];
      setAddresses(nextAddresses);
      setCache<SavedAddress[]>(userId, "addresses", nextAddresses);
      handleSelect(`${created.label} - ${created.city}`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menambahkan alamat."
      );
    } finally {
      setIsSavingAddress(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/30 z-[1000] flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-md w-full p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {isAddingAddress ? (
          <>
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingAddress(false);
                    setFormError(null);
                  }}
                  className="cursor-pointer text-gray-500 hover:text-gray-700 p-1"
                  aria-label="Kembali"
                >
                  <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
                </button>
                <h2 className="text-lg font-semibold text-gray-800">
                  Tambah Alamat Baru
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer text-gray-400 hover:text-gray-600"
                aria-label="Tutup modal lokasi"
              >
                <FontAwesomeIcon icon={faTimes} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAddress} className="space-y-3">
              <div>
                <label
                  htmlFor="loc-label"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  Label Alamat
                </label>
                <input
                  type="text"
                  name="label"
                  id="loc-label"
                  placeholder="Contoh: Rumah, Kantor"
                  required
                  className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="loc-recipient"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Nama Penerima
                  </label>
                  <input
                    type="text"
                    name="recipientName"
                    id="loc-recipient"
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label
                    htmlFor="loc-phone"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    id="loc-phone"
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="loc-full"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  Alamat Lengkap
                </label>
                <textarea
                  name="fullAddress"
                  id="loc-full"
                  rows={2}
                  placeholder="Nama Jalan, Nomor Rumah, RT/RW, Kelurahan"
                  required
                  className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5 resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label
                    htmlFor="loc-city"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Kota/Kabupaten
                  </label>
                  <input
                    type="text"
                    name="city"
                    id="loc-city"
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label
                    htmlFor="loc-province"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Provinsi
                  </label>
                  <input
                    type="text"
                    name="province"
                    id="loc-province"
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label
                    htmlFor="loc-postal"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    id="loc-postal"
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs text-red-600 text-center">{formError}</p>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsAddingAddress(false)}
                  className="cursor-pointer px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingAddress}
                  className="cursor-pointer px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-md disabled:opacity-50"
                >
                  {isSavingAddress ? "Menyimpan..." : "Simpan Alamat"}
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-bold text-gray-800">
                Mau kirim belanjaan kemana?
              </h2>
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer text-gray-400 hover:text-gray-600"
                aria-label="Tutup modal lokasi"
              >
                <FontAwesomeIcon icon={faTimes} className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-5">
              Biar pengalaman belanjamu lebih baik, pilih alamat dulu.
            </p>

            <div className="mb-5">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-semibold text-sm text-gray-800">
                  {isLoggedIn && addresses.length > 0
                    ? "Alamat Tersimpan"
                    : "Tambah Alamat Pengirimanmu"}
                </h3>
                {isLoggedIn && addresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsAddingAddress(true)}
                    className="cursor-pointer text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1"
                  >
                    <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                    Tambah Alamat
                  </button>
                )}
              </div>

              {!isLoggedIn ? (
                <div className="bg-gray-50 p-4 rounded-lg text-center">
                  <p className="text-sm text-gray-600 mb-3">
                    Silakan masuk atau daftar terlebih dahulu untuk menambahkan
                    alamat pengiriman.
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={onOpenLogin}
                      className="cursor-pointer px-4 py-2 text-sm font-medium bg-white text-teal-700 border border-teal-700 rounded-lg hover:bg-teal-50"
                    >
                      Masuk
                    </button>
                    <Link
                      href="/register"
                      onClick={handleClose}
                      className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700"
                    >
                      Daftar
                    </Link>
                  </div>
                </div>
              ) : isLoadingAddresses ? (
                <div className="bg-gray-50 p-4 rounded-lg text-center text-xs text-gray-500">
                  Memuat daftar alamat...
                </div>
              ) : addresses.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() =>
                        handleSelect(`${addr.label} - ${addr.city}`)
                      }
                      className="cursor-pointer w-full text-left p-3 rounded-lg border border-gray-200 hover:border-teal-500 hover:bg-teal-50/40 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                          <FontAwesomeIcon
                            icon={faMapMarkerAlt}
                            className="w-3.5 h-3.5 text-teal-600"
                          />
                          {addr.label}
                        </span>
                        {addr.isPrimary && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-teal-100 text-teal-700">
                            Utama
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-700 mt-1">
                        {addr.recipientName} ({addr.phoneNumber})
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {addr.fullAddress}, {addr.city}, {addr.province}{" "}
                        {addr.postalCode}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg text-center">
                  <p className="text-sm text-gray-600 mb-3">
                    Kamu belum memiliki alamat
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsAddingAddress(true)}
                    className="cursor-pointer inline-block bg-teal-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-teal-700"
                  >
                    Tambah Alamat
                  </button>
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold text-sm text-gray-800 mb-2.5">
                Mau pakai cara lain?
              </h3>

              <div className="relative mb-3">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="w-4 h-4 absolute left-3 top-3 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Pilih kota atau kecamatan"
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && locationSearch.trim()) {
                      handleSelect(locationSearch.trim());
                    }
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={isLocating}
                className="cursor-pointer w-full flex items-center justify-center space-x-2 bg-blue-50 text-blue-600 py-2 rounded-lg text-sm hover:bg-blue-100 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <FontAwesomeIcon icon={faLocationArrow} className="w-4 h-4" />
                <span>
                  {isLocating
                    ? "Mendeteksi lokasi..."
                    : "Gunakan lokasi saat ini"}
                </span>
              </button>

              {locationError && (
                <p className="mt-2.5 text-xs text-red-600 text-center">
                  {locationError}
                </p>
              )}

              {authNotice && !isLoggedIn && (
                <p className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
                  Silakan{" "}
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="cursor-pointer font-semibold underline hover:text-amber-900"
                  >
                    masuk
                  </button>{" "}
                  atau{" "}
                  <Link
                    href="/register"
                    onClick={handleClose}
                    className="font-semibold underline hover:text-amber-900"
                  >
                    daftar
                  </Link>{" "}
                  terlebih dahulu untuk menggunakan lokasi saat ini.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
