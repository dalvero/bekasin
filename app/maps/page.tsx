// app/maps/page.tsx
"use client";

import dynamic from "next/dynamic";

// Skeleton yang muncul saat MapDisplay sedang di-load
const MapsPageSkeleton = () => (
  <div className="animate-pulse">
    {/* Search bar skeleton */}
    <div className="h-12 bg-gray-200 rounded-xl mb-3" />

    {/* Controls skeleton */}
    <div className="flex flex-col lg:flex-row gap-2 mb-2">
      <div className="h-10 w-full lg:w-48 bg-gray-200 rounded-xl" />
      <div className="h-10 w-full lg:w-40 bg-gray-200 rounded-xl" />
      <div className="h-10 w-full lg:w-36 bg-gray-200 rounded-xl" />
      <div className="h-10 w-full lg:w-32 bg-gray-200 rounded-xl" />
    </div>

    {/* Map + Legend skeleton */}
    <div className="flex flex-col lg:flex-row gap-2">
      <div className="flex-1 mt-2 p-1 mb-4 rounded-xl shadow-sm">
        <div
          className="h-[65vh] bg-gray-200 rounded-lg relative overflow-hidden"
        >
          <div
            className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200"
            style={{ animation: "shimmer 1.5s infinite" }}
          />
        </div>
      </div>
      <div className="w-full lg:w-[300px] mt-1 flex-shrink-0">
        <div className="h-64 bg-gray-200 rounded-xl" />
      </div>
    </div>

    {/* Shimmer keyframes */}
    <style jsx>{`
      @keyframes shimmer {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
    `}</style>
  </div>
);

const MapComponent = dynamic(() => import("@/app/maps/components/MapDisplay"), {
  ssr: false,
  loading: () => <MapsPageSkeleton />,
});

const MapsPage = () => {
  return (
    <div className="w-full max-w-[960px] mx-auto px-4 sm:px-6 pt-5 pb-8">
      <MapComponent />
    </div>
  );
};

export default MapsPage;
