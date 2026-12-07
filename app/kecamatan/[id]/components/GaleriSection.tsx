/* eslint-disable @typescript-eslint/no-unused-vars */
// app/kecamatan/[id]/components/GaleriSection.tsx
"use client";

import Image from "next/image";
import { FiImage, FiLoader } from "react-icons/fi";

interface GaleriSectionProps {
  isLoading: boolean;
  namaKecamatan: string;
  fotoUrls?: string[] | null;
}

export default function GaleriSection({
  isLoading,
  namaKecamatan,
  fotoUrls,
}: GaleriSectionProps) {
  if (isLoading) {
    return (
      <section className="mt-8 sm:mt-10 animate-pulse">
        <div className="h-8 w-1/3 bg-slate-300 rounded mb-6"></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="aspect-square bg-slate-200 rounded-lg"
            ></div>
          ))}
        </div>
      </section>
    );
  }

  if (!fotoUrls || fotoUrls.length === 0) {
    return null;
  }

  return (
    <section className="mt-8 sm:mt-10">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center">
        <FiImage className="mr-3 text-purple-600 w-6 h-6 sm:w-7 sm:h-7" />{" "}
        Galeri Kecamatan {namaKecamatan}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {fotoUrls.map((url, index) => (
          <div
            key={index}
            className="aspect-w-1 aspect-h-1 relative rounded-lg overflow-hidden shadow-md group cursor-pointer"
          >
            <Image
              src={url}
              alt={`Galeri Kecamatan ${namaKecamatan} ${index + 1}`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300 ease-in-out"
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
