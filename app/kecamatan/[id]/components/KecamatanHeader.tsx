// app/kecamatan/[id]/components/KecamatanHeader.tsx
"use client";

import Image from "next/image";

interface KecamatanHeaderProps {
  isLoading: boolean;
  namaKecamatan: string;
  kabupatenKota?: string | null;
  bannerUrl?: string | null;
  logoUrl?: string | null;
}

export default function KecamatanHeader({
  isLoading,
  namaKecamatan,
  kabupatenKota,
  bannerUrl,
  logoUrl,
}: KecamatanHeaderProps) {
  if (isLoading) {
    return (
      <header className="relative rounded-b-xl bg-blue-50 py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-blue-200 animate-pulse"></div>
          <div className="h-8 w-3/4 sm:w-1/2 mx-auto bg-blue-200 rounded-lg animate-pulse"></div>
          <div className="h-5 w-1/2 sm:w-1/3 mx-auto mt-3 bg-blue-200 rounded-md animate-pulse"></div>
        </div>
      </header>
    );
  }

  return (
    <header
      className="relative bg-black text-white rounded-b-lg py-36 sm:py-36 md:py-36 bg-cover bg-center"
      style={{
        backgroundImage: bannerUrl
          ? `url('${bannerUrl.replace(/'/g, "%27")}')`
          : undefined,
      }}
    >
      <div className="absolute inset-0 bg-gray-900/50 rounded-b-xl"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center text-center">
        {logoUrl && (
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 mb-6">
            <Image
              src={logoUrl}
              alt={`Logo ${namaKecamatan}`}
              fill
              className="rounded-full shadow-lg object-contain bg-white p-2 border-2 border-white/90"
              sizes="(max-width: 640px) 80px, 96px"
            />
          </div>
        )}

        <h1 className="text-4xl sm:text-4xl md:text-5xl font-semibold mb-2 text-white">
          Kecamatan {namaKecamatan}
        </h1>

        {kabupatenKota && (
          <p className="text-lg sm:text-2xl text-blue-100 font-medium">
            Kabupaten {kabupatenKota}
          </p>
        )}
      </div>
    </header>
  );
}
