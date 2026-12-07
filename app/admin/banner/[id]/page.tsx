"use client";

import { useEffect, useState } from "react";
import { useRouter, notFound } from "next/navigation";
import BannerForm from "../components/BannerForm";
import { BannerAdminData } from "../page";
import { FiLoader, FiAlertTriangle, FiArrowLeft } from "react-icons/fi";
import Link from "next/link";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

async function fetchBannerById(id: string): Promise<BannerAdminData | null> {
  const res = await fetch(`/api/admin/banner/${id}`);
  if (!res.ok) {
    if (res.status === 404) {
      return null;
    }
    const errorData = await res
      .json()
      .catch(() => ({ error: "Gagal mengambil data banner." }));
    throw new Error(
      errorData.error || `Gagal mengambil data banner (ID: ${id})`
    );
  }
  return res.json();
}

export default function EditBannerPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const invalidatePrefix = useProfileCacheStore((s) => s.invalidatePrefix);
  const bannerId = params.id;

  const [banner, setBanner] = useState<BannerAdminData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bannerId) {
      setError("ID Banner tidak valid.");
      setIsLoading(false);
      return;
    }

    const loadBanner = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchBannerById(bannerId);
        if (data) {
          setBanner(data);
        } else {
          setIsNotFound(true);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan tidak diketahui saat memuat banner."
        );
        console.error("Error loading banner for edit:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadBanner();
  }, [bannerId]);

  const handleFormSubmitSuccess = () => {
    invalidatePrefix("admin:banners");
    router.push("/admin/banner");
  };

  if (isNotFound) {
    notFound();
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 sm:py-12 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <FiLoader className="w-8 h-8 sm:w-12 sm:h-12 animate-spin text-sky-600 mb-3 sm:mb-4" />
        <p className="text-sm sm:text-base text-gray-600 text-center px-4">
          Memuat data banner untuk diedit...
        </p>
      </div>
    );
  }

  if (error && !banner) {
    return (
      <div className="container mx-auto px-4 py-8 sm:py-12 text-center">
        <FiAlertTriangle className="w-10 h-10 sm:w-12 sm:h-12 text-red-500 mx-auto mb-3 sm:mb-4" />
        <p className="text-sm sm:text-base text-red-600 mb-4 sm:mb-6 px-4 leading-relaxed">
          <span className="font-medium">Error:</span> {error}
        </p>
        <Link
          href="/admin/banner"
          className="inline-block px-4 sm:px-5 py-2.5 bg-teal-600 text-white text-sm sm:text-base rounded-lg hover:bg-teal-700 transition-colors"
        >
          Kembali ke Daftar Banner
        </Link>
      </div>
    );
  }

  if (!banner) {
    return (
      <div className="container mx-auto px-4 py-8 sm:py-12 text-center">
        <p className="text-sm sm:text-base text-gray-600">
          Data banner tidak dapat dimuat.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <div className="mb-4 sm:mb-6">
        <Link
          href="/admin/banner"
          className="text-teal-600 hover:text-teal-700 font-medium inline-flex items-center text-sm transition-colors"
        >
          <FiArrowLeft className="mr-1.5 w-4 h-4" />
          <span>Kembali ke Daftar Banner</span>
        </Link>
      </div>

      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
          Edit Banner
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">
          Ubah informasi banner yang sudah ada
        </p>
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 md:p-8">
        <BannerForm
          initialData={banner}
          onFormSubmitSuccess={handleFormSubmitSuccess}
        />
      </div>
    </div>
  );
}
