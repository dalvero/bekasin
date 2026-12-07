"use client";

import { useRouter } from "next/navigation";
import BannerForm from "../components/BannerForm";
import { FiArrowLeft } from "react-icons/fi";
import Link from "next/link";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

export default function NewBannerPage() {
  const router = useRouter();
  const invalidatePrefix = useProfileCacheStore((s) => s.invalidatePrefix);

  const handleFormSubmitSuccess = () => {
    invalidatePrefix("admin:banners");
    router.push("/admin/banner");
  };

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/admin/banner"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 mb-2"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Banner</span>
        </Link>
        <h1 className="text-lg font-semibold text-gray-800">
          Tambah Banner Baru
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Unggah gambar dan atur tautan banner untuk ditampilkan di beranda
        </p>
      </div>

      <BannerForm onFormSubmitSuccess={handleFormSubmitSuccess} />
    </div>
  );
}
