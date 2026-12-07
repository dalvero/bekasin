"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiPlusCircle,
  FiLoader,
  FiAlertTriangle,
  FiImage,
} from "react-icons/fi";
import BannerTable from "./components/BannerTable";
import { useSession } from "next-auth/react";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";
export interface BannerAdminData {
  id: string;
  title?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

async function fetchBanners(): Promise<BannerAdminData[]> {
  const res = await fetch("/api/admin/banner");
  if (!res.ok) {
    console.error("Failed to fetch banners, status:", res.status);
    const errorData = await res
      .json()
      .catch(() => ({ error: "Gagal mengambil data banner." }));
    throw new Error(errorData.error || "Gagal mengambil data banner.");
  }
  return res.json();
}

export default function AdminBannerPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedBanners = getCache<BannerAdminData[]>(userId, "admin:banners");

  const [banners, setBanners] = useState<BannerAdminData[]>(
    cachedBanners ?? []
  );
  const [isLoading, setIsLoading] = useState(!cachedBanners);
  const [error, setError] = useState<string | null>(null);

  const loadBanners = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setError(null);
    try {
      const data = await fetchBanners();
      setBanners(data);
      setCache<BannerAdminData[]>(userId, "admin:banners", data);
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan tidak diketahui."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    const existing = getCache<BannerAdminData[]>(userId, "admin:banners");
    if (existing) {
      setBanners(existing);
      setIsLoading(false);
    }
    loadBanners(Boolean(existing));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleDeleteSuccess = (deletedBannerId: string) => {
    setBanners((prevBanners) => {
      const next = prevBanners.filter(
        (banner) => banner.id !== deletedBannerId
      );
      setCache<BannerAdminData[]>(userId, "admin:banners", next);
      return next;
    });
  };

  const handleToggleStatusSuccess = (bannerId: string, isActive: boolean) => {
    setBanners((prevBanners) => {
      const next = prevBanners.map((banner) =>
        banner.id === bannerId ? { ...banner, isActive } : banner
      );
      setCache<BannerAdminData[]>(userId, "admin:banners", next);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 text-center">
        <FiLoader className="animate-spin mx-auto text-2xl text-teal-600" />
        <p className="mt-2 text-sm text-gray-600">Memuat daftar banner...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 text-center text-red-600 bg-red-50 rounded-2xl border border-red-100">
        <FiAlertTriangle className="inline mr-2" />
        <span>{error}</span>
        <div className="mt-3">
          <button
            type="button"
            onClick={() => loadBanners(false)}
            className="cursor-pointer px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">
            Manajemen Banner
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Atur banner promo yang tampil di halaman beranda
          </p>
        </div>
        <Link
          href="/admin/banner/new"
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium text-white bg-teal-600 hover:bg-teal-700"
        >
          <FiPlusCircle className="-ml-1 mr-2 w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Tambah Banner Baru</span>
        </Link>
      </div>
      {banners.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
          <BannerTable
            banners={banners}
            onDeleteSuccess={handleDeleteSuccess}
            onToggleStatusSuccess={handleToggleStatusSuccess}
          />
        </div>
      ) : (
        <div className="text-center py-8 sm:py-12 bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <FiImage className="mx-auto text-4xl sm:text-5xl text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm sm:text-base mb-3 px-4">
            Belum ada banner yang ditambahkan.
          </p>
          <Link
            href="/admin/banner/new"
            className="inline-block text-teal-600 hover:text-teal-700 font-semibold text-sm"
          >
            + Buat Banner Pertamamu
          </Link>
        </div>
      )}
    </div>
  );
}
