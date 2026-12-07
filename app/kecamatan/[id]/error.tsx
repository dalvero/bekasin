// app/kecamatan/[id]/error.tsx
"use client";

import { useEffect } from "react";
import { FiAlertTriangle } from "react-icons/fi";
import Link from "next/link";

interface KecamatanErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function KecamatanError({ error, reset }: KecamatanErrorProps) {
  useEffect(() => {
    console.error("Kecamatan Page Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 text-red-700 p-6 text-center">
      <FiAlertTriangle className="w-16 h-16 text-red-500 mb-6" />
      <h1 className="text-3xl font-bold mb-3">Oops! Terjadi Kesalahan</h1>
      <p className="text-lg mb-2">
        Kami tidak dapat memuat informasi untuk kecamatan ini.
      </p>
      <p className="text-sm mb-6 max-w-md">
        Detail Kesalahan: {error.message || "Kesalahan tidak diketahui."}
        {error.digest && (
          <span className="block mt-1 text-xs">Digest: {error.digest}</span>
        )}
      </p>
      <button
        onClick={() => reset()}
        className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
      >
        Coba Lagi
      </button>
      <Link
        href="/"
        className="mt-4 text-sm text-red-700 hover:text-red-900 hover:underline"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
