// app/products/[slug]/components/StoreInfoCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { FiMapPin } from "react-icons/fi";

interface StoreData {
  id: string;
  name: string;
  logo: string | null;
  followers?: number | null;
  locationCity?: string | null;
}

interface StoreInfoCardProps {
  store: StoreData;
  className?: string;
}

const StoreInfoCard = ({ store, className = "" }: StoreInfoCardProps) => {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-3 ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href={`/store/${store.id}`}
          className="relative w-11 h-11 flex-shrink-0 block cursor-pointer group"
          aria-label={`Kunjungi toko ${store.name}`}
        >
          <Image
            src={store.logo || "/img/default.jpg"}
            alt={`Logo ${store.name}`}
            fill
            className="rounded-full object-cover ring-1 ring-gray-200 group-hover:ring-teal-500 transition-all"
            sizes="44px"
          />
        </Link>

        <div className="min-w-0">
          <Link
            href={`/store/${store.id}`}
            className="font-bold text-sm text-gray-900 hover:text-teal-600 transition-colors block truncate"
          >
            {store.name}
          </Link>
          {store.locationCity && (
            <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-500 truncate">
              <FiMapPin className="w-3 h-3 text-teal-600 shrink-0" />
              <span className="truncate">{store.locationCity}</span>
            </div>
          )}
        </div>
      </div>

      {/* Tombol Follow sementara disembunyikan hingga backend StoreFollower siap (lihat docs/CHECK_FEATURE.md) */}
      <Link
        href={`/store/${store.id}`}
        className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-teal-600 text-teal-600 bg-white hover:bg-teal-50 transition-colors whitespace-nowrap shrink-0"
      >
        Kunjungi Toko
      </Link>
    </div>
  );
};

export default StoreInfoCard;
