// app/products/[slug]/components/StoreInfoCard.tsx
"use client";

import Image from "next/image";
import { FaUserPlus, FaMapMarkerAlt, FaUsers } from "react-icons/fa";
import Link from "next/link";

interface StoreData {
  id: string;
  name: string;
  logo: string | null; // Ini yang akan kita perhatikan untuk error kedua
  followers: number | null;
  locationCity?: string | null;
}

interface StoreInfoCardProps {
  store: StoreData;
  className?: string;
}

const StoreInfoCard = ({ store, className = "" }: StoreInfoCardProps) => {
  return (
    <div
      className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100 shadow-sm ${className}`}
    >
      {/* Link untuk Logo Toko - TANPA legacyBehavior */}
      <Link
        href={`/store/${store.id}`}
        className="relative w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 flex-shrink-0 block cursor-pointer group" // Styling langsung di Link
        aria-label={`Kunjungi toko ${store.name}`}
      >
        {/* Image langsung jadi anak Link */}
        <Image
          src={store.logo || "/img/default.jpg"}
          alt={`Logo ${store.name}`}
          fill
          className="rounded-full object-cover ring-2 ring-white group-hover:ring-blue-300 transition-all duration-200 shadow-sm"
          sizes="64px" // Pastikan ini sesuai
        />
      </Link>

      <div className="flex-1 min-w-0">
        {/* Link untuk Nama Toko - TANPA legacyBehavior */}
        <Link
          href={`/store/${store.id}`}
          className="font-semibold text-sm sm:text-base lg:text-lg text-gray-800 hover:text-blue-600 transition cursor-pointer block truncate" // Styling langsung di Link
        >
          {store.name}
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mt-1">
          <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-500">
            <FaUsers className="text-xs" />
            <span>{(store.followers ?? 0).toLocaleString()} Pengikut</span>
          </div>

          {store.locationCity && (
            <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-500">
              <FaMapMarkerAlt className="text-xs" />
              <span className="truncate">{store.locationCity}</span>
            </div>
          )}
        </div>
      </div>

      <button
        onClick={() => alert(`Mengikuti ${store.name} (implementasi)`)}
        className="text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 bg-white text-blue-600 rounded-full border border-blue-500 hover:bg-blue-50 active:bg-blue-100 transition-colors flex items-center gap-1.5 font-medium shadow-sm whitespace-nowrap"
      >
        <FaUserPlus className="text-xs" />
        <span className="hidden sm:inline">Ikuti</span>
        <span className="sm:hidden">+</span>
      </button>
    </div>
  );
};

export default StoreInfoCard;
