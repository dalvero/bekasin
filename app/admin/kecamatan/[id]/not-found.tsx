import Link from "next/link";
import { FiAlertCircle } from "react-icons/fi";

export default function KecamatanDetailNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] p-4 sm:p-6 text-center max-w-md mx-auto">
      <FiAlertCircle className="w-12 h-12 sm:w-16 sm:h-16 text-yellow-500 mb-4 sm:mb-6" />
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 leading-tight">
        Maaf, Data Tidak Ditemukan
      </h1>
      <p className="text-sm sm:text-lg text-gray-600 mb-6 leading-relaxed px-2">
        Detail kecamatan yang Anda cari tidak dapat ditemukan. Mungkin sudah
        dihapus atau ID tidak valid.
      </p>
      <Link
        href="/admin/kecamatan"
        className="w-full sm:w-auto px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 text-sm sm:text-base"
      >
        Kembali ke Daftar Kecamatan
      </Link>
    </div>
  );
}
