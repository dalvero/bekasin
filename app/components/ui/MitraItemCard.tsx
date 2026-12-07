/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
// app/components/ui/MitraItemCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { FiMapPin, FiTool, FiAward } from "react-icons/fi";
import { MitraDiKecamatan } from "@/app/kecamatan/[id]/page";

interface MitraItemCardProps {
  mitra: MitraDiKecamatan;
}

export default function MitraItemCard({ mitra }: MitraItemCardProps) {
  const { id, businessName, image, address, expertise } = mitra;
  const detailLink = `/mitra/${id}`;
  const renderExpertise = () => {
    if (!expertise) return null;
    if (typeof expertise === "string" && expertise.trim() !== "") {
      return (
        <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-medium rounded-full mr-1 mb-1 inline-block">
          {expertise}
        </span>
      );
    }
    if (Array.isArray(expertise)) {
      return expertise.slice(0, 2).map((exp, index) => (
        <span
          key={index}
          className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-medium rounded-full mr-1 mb-1 inline-block"
        >
          {typeof exp === "object" ? (exp as any).nama : exp}{" "}
          {/* Handle jika array of objects */}
        </span>
      ));
    }
    return null;
  };

  return (
    <Link href={detailLink} passHref legacyBehavior>
      <a
        className="block bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden h-full group"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div className="flex flex-col h-full">
          <div className="relative h-28 w-full bg-gray-200 group-hover:opacity-90 transition-opacity">
            {image ? (
              <Image
                src={image}
                alt={businessName || "Gambar Mitra"}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-200">
                <FiTool className="w-10 h-10 text-slate-400" />
              </div>
            )}
          </div>

          <div className="p-3 sm:p-4 flex-grow">
            <h3
              className="font-semibold text-sm sm:text-base text-emerald-700 group-hover:text-emerald-600 transition-colors mb-1 truncate"
              title={businessName}
            >
              {businessName || "Nama Mitra"}
            </h3>

            {address && (
              <p
                className="text-xs text-gray-600 line-clamp-2 mb-2"
                title={address}
              >
                <FiMapPin className="inline w-3 h-3 mr-1 mb-0.5 text-gray-400" />
                {address}
              </p>
            )}

            {expertise && (
              <div className="mt-1 mb-1">
                <div className="flex flex-wrap">
                  {renderExpertise()}
                  {Array.isArray(expertise) && expertise.length > 2 && (
                    <span className="px-2 py-0.5 text-[10px] text-gray-500 mb-1 inline-block">
                      +{expertise.length - 2} lainnya
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </a>
    </Link>
  );
}
