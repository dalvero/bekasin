// app/admin/banner/[id]/not-found.tsx
import Link from "next/link";
import { FiAlertCircle } from "react-icons/fi";

export default function BannerNotFound() {
  return (
    <div className="container mx-auto px-4 py-8 sm:py-12 md:py-16 min-h-screen flex flex-col items-center justify-center text-center">
      <FiAlertCircle className="w-12 h-12 sm:w-16 sm:h-16 text-yellow-500 mb-4 sm:mb-6" />

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 sm:mb-3">
        Banner Tidak Ditemukan
      </h1>

      <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8 max-w-xs sm:max-w-md leading-relaxed px-2">
        Maaf, kami tidak dapat menemukan banner yang Anda cari. Mungkin sudah
        dihapus atau ID-nya salah.
      </p>

      <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 w-full max-w-xs sm:max-w-none justify-center">
        <Link
          href="/admin/banner"
          className="w-full sm:w-auto px-5 py-2.5 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-colors text-sm"
        >
          Kembali ke Daftar Banner
        </Link>
        <Link
          href="/admin"
          className="w-full sm:w-auto px-5 py-2.5 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors text-sm"
        >
          Ke Dashboard Admin
        </Link>
      </div>
    </div>
  );
}
