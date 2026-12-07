/* eslint-disable @typescript-eslint/no-unused-vars */
// app/components/ui/TokoItemCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { FiMapPin, FiStar } from "react-icons/fi";
import { TokoDiKecamatan } from "@/app/kecamatan/[id]/page";

interface TokoItemCardProps {
  toko: TokoDiKecamatan;
}

export default function TokoItemCard({ toko }: TokoItemCardProps) {
  const { storeName, userId, logoUrl, location } = toko;

  return (
    <Link href={`/store/${userId}`} passHref legacyBehavior>
      <a
        className="block bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden h-full group"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div className="flex flex-col h-full">
          <div className="p-4 flex-grow">
            <div className="flex items-center mb-3">
              <div className="relative w-12 h-12 mr-3 flex-shrink-0">
                <Image
                  src={logoUrl || "/images/default-store-logo.png"}
                  alt={storeName || "Logo Toko"}
                  fill
                  className="rounded-full object-cover border border-gray-100 bg-gray-200"
                  sizes="48px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3
                  className="font-semibold text-sm sm:text-base text-sky-700 group-hover:text-sky-600 transition-colors truncate"
                  title={storeName}
                >
                  {storeName || "Nama Toko"}
                </h3>
              </div>
            </div>

            {location && (
              <p
                className="text-xs text-gray-600 line-clamp-2 mb-1"
                title={location}
              >
                <FiMapPin className="inline w-3 h-3 mr-1 mb-0.5 text-gray-400" />
                {location}
              </p>
            )}
          </div>
        </div>
      </a>
    </Link>
  );
}
