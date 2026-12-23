import type { Metadata } from "next";
import Link from "next/link";
import { FiStar, FiZap, FiTruck, FiAward, FiArrowLeft } from "react-icons/fi";

export const metadata: Metadata = {
  title: "Bekasin Premium - Segera Hadir",
  description:
    "Program keanggotaan eksklusif untuk pengalaman jual beli barang bekas yang lebih maksimal di Bekasin.",
};

const BENEFITS = [
  {
    icon: FiZap,
    text: "Akses lebih awal ke produk-produk pilihan",
  },
  {
    icon: FiTruck,
    text: "Voucher gratis ongkir setiap bulan",
  },
  {
    icon: FiAward,
    text: "Badge premium di profil toko dan pembeli",
  },
];

export default function MembershipPage() {
  return (
    <div className="w-full min-h-[75vh] bg-gray-50 pt-10 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 mb-5">
          <FiStar className="h-7 w-7" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          Bekasin Premium
        </h1>
        <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto mb-8">
          Program keanggotaan eksklusif sedang kami persiapkan untuk pengalaman
          jual beli yang lebih hemat dan maksimal.
        </p>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200">
            Segera Hadir
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {BENEFITS.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"
              >
                <Icon className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                  {text}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
            >
              <FiArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
