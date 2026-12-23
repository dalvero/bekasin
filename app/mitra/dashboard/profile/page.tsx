"use client";

import { useState, useEffect } from "react";
import {
  FiLoader,
  FiSave,
  FiEdit3,
  FiMapPin,
  FiPhone,
  FiMail,
  FiGlobe,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import Image from "next/image";
import ImageUploader from "./components/ImageUploader";
import dynamic from "next/dynamic";

interface PartnerProfile {
  id: string;
  businessName: string;
  description: string;
  address: string;
  phoneNumber: string;
  email: string;
  website: string | null;
  instagram: string | null;
  facebook: string | null;
  image: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

const MapPicker = dynamic(
  () => import("@/app/mitra/dashboard/profile/MapPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] sm:h-[400px] animate-pulse bg-gray-200 rounded-lg" />
    ),
  }
);

export default function MitraProfilePage() {
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<PartnerProfile>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [coordinates, setCoordinates] = useState<{
    latitude: number | null;
    longitude: number | null;
  }>({
    latitude: null,
    longitude: null,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/mitra/profile");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch profile");
        }

        setProfile(data.partner);
        setEditForm(data.partner);
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast.error("Gagal memuat profil");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch("/api/mitra/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile");
      }

      setProfile(data.partner);
      setIsEditing(false);
      toast.success("Profil berhasil diperbarui");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Gagal memperbarui profil");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveCoordinates = async () => {
    try {
      const response = await fetch("/api/mitra/update-location", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal menyimpan lokasi");
      }

      toast.success("Lokasi berhasil disimpan!");
    } catch (error) {
      console.error("Error saving coordinates:", error);
      toast.error("Gagal menyimpan lokasi");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <FiLoader className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center text-gray-600 px-4">
        Terjadi kesalahan saat memuat profil
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 bg-gradient-to-r from-teal-600 to-teal-800">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              Profil Mitra
            </h1>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center justify-center px-4 py-2 bg-white text-teal-600 rounded-md hover:bg-teal-50 transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                <FiEdit3 className="w-4 h-4 mr-2" />
                Edit Profil
              </button>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Logo atau Foto Bisnis
                </label>
                <ImageUploader
                  currentImage={editForm.image || null}
                  onImageUploaded={(url) =>
                    setEditForm((prev) => ({ ...prev, image: url }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Nama Bisnis
                  </label>
                  <input
                    type="text"
                    value={editForm.businessName || ""}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        businessName: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:border-teal-600 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editForm.email || ""}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:border-teal-600 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    value={editForm.phoneNumber || ""}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        phoneNumber: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:border-teal-600 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Website
                  </label>
                  <input
                    type="url"
                    value={editForm.website || ""}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        website: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:border-teal-600 text-sm"
                    placeholder="https://"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={editForm.instagram || ""}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        instagram: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:border-teal-600 text-sm"
                    placeholder="@username"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Facebook
                  </label>
                  <input
                    type="text"
                    value={editForm.facebook || ""}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        facebook: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:border-teal-600 text-sm"
                    placeholder="facebook.com/page"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Alamat
                </label>
                <textarea
                  value={editForm.address || ""}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      address: e.target.value,
                    }))
                  }
                  rows={3}
                  className="mt-1 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:border-teal-600 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Deskripsi Bisnis
                </label>
                <textarea
                  value={editForm.description || ""}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={4}
                  className="mt-1 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:border-teal-600 text-sm"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setEditForm(profile);
                  }}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-base"
                  disabled={isSaving}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 disabled:opacity-50 text-base"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <FiSave className="w-4 h-4 mr-2" />
                      Simpan Perubahan
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-shrink-0 mx-auto sm:mx-0">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24">
                    {profile.image ? (
                      <Image
                        src={profile.image}
                        alt={profile.businessName}
                        fill
                        className="rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-teal-100 flex items-center justify-center">
                        <span className="text-xl sm:text-2xl font-bold text-teal-600">
                          {profile.businessName[0]}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                    {profile.businessName}
                  </h2>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      profile.status === "APPROVED"
                        ? "bg-green-100 text-green-800"
                        : profile.status === "PENDING"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                    } mt-2`}
                  >
                    {profile.status === "APPROVED"
                      ? "Terverifikasi"
                      : profile.status === "PENDING"
                        ? "Menunggu Verifikasi"
                        : "Ditolak"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-6">
                <div className="space-y-3">
                  <div className="flex items-start space-x-3 text-gray-600">
                    <FiMapPin className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <span className="text-sm sm:text-base break-words">
                      {profile.address}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-gray-600">
                    <FiPhone className="w-5 h-5 flex-shrink-0" />
                    <a
                      href={`tel:${profile.phoneNumber}`}
                      className="text-sm sm:text-base text-teal-600 hover:underline"
                    >
                      {profile.phoneNumber}
                    </a>
                  </div>
                  <div className="flex items-center space-x-3 text-gray-600">
                    <FiMail className="w-5 h-5 flex-shrink-0" />
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-sm sm:text-base text-teal-600 hover:underline break-all"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>

                <div className="space-y-3">
                  {profile.website && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <FiGlobe className="w-5 h-5 flex-shrink-0" />
                      <a
                        href={profile.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm sm:text-base text-teal-600 hover:underline break-all"
                      >
                        {profile.website}
                      </a>
                    </div>
                  )}
                  {profile.instagram && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <span className="font-bold text-sm sm:text-base">
                        IG:
                      </span>
                      <a
                        href={`https://instagram.com/${profile.instagram.replace(
                          "@",
                          ""
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm sm:text-base text-teal-600 hover:underline break-all"
                      >
                        {profile.instagram}
                      </a>
                    </div>
                  )}
                  {profile.facebook && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <span className="font-bold text-sm sm:text-base">
                        FB:
                      </span>
                      <a
                        href={profile.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm sm:text-base text-teal-600 hover:underline break-all"
                      >
                        {profile.facebook}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Tentang Bisnis
                </h3>
                <p className="text-gray-600 text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                  {profile.description}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 mt-6">
        <h2 className="text-xl sm:text-2xl font-semibold mb-4">Lokasi Mitra</h2>
        <p className="text-gray-600 mb-4 text-sm sm:text-base">
          Pilih lokasi Anda di peta untuk memudahkan pelanggan menemukan Anda
        </p>

        <div className="mb-4">
          <MapPicker
            coordinates={coordinates}
            onSelectLocation={(lat, lng) => {
              setCoordinates({
                latitude: lat,
                longitude: lng,
              });
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Latitude
            </label>
            <input
              type="number"
              value={coordinates.latitude || ""}
              onChange={(e) =>
                setCoordinates((prev) => ({
                  ...prev,
                  latitude: parseFloat(e.target.value) || null,
                }))
              }
              className="w-full p-2 border rounded-md text-base"
              placeholder="Contoh: -7.9666"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Longitude
            </label>
            <input
              type="number"
              value={coordinates.longitude || ""}
              onChange={(e) =>
                setCoordinates((prev) => ({
                  ...prev,
                  longitude: parseFloat(e.target.value) || null,
                }))
              }
              className="w-full p-2 border rounded-md text-base"
              placeholder="Contoh: 112.6326"
            />
          </div>
        </div>

        <button
          onClick={handleSaveCoordinates}
          disabled={!coordinates.latitude || !coordinates.longitude}
          className="w-full sm:w-auto bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-base"
        >
          Simpan Lokasi
        </button>
      </div>
    </div>
  );
}
