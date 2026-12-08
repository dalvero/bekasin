"use client";

import dynamic from "next/dynamic";
import Image from "next/image";

const DynamicLeafletMap = dynamic(() => import("@/app/components/maps/HomeMapPreview"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[450px] md:h-[550px] bg-gray-100 rounded-xl animate-pulse flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-gray-500">Memuat peta...</p>
      </div>
    </div>
  ),
});

export default function ClientLeafletMap() {
  return (
    <div className="w-full">
      {/* Bagian peta */}
      <DynamicLeafletMap />
    </div>
  );
}
