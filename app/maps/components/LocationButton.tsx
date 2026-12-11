"use client";

import { useState } from "react";

interface LocationButtonProps {
  onLocationFound: () => void;
  isLocating: boolean;
}

export const LocationButton = ({
  onLocationFound,
  isLocating,
}: LocationButtonProps) => {
  return (
    <button
      id="fitur-cari-lokasi"
      type="button"
      onClick={onLocationFound}
      disabled={isLocating}
      className="cursor-pointer w-full lg:w-auto h-8 px-3 flex items-center justify-center gap-1.5 whitespace-nowrap text-white text-xs font-medium bg-gradient-to-tl from-brand-dark to-brand hover:from-brand-hover hover:to-brand-hover-light rounded-lg transition-colors duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLocating ? (
        <>
          <svg
            className="w-4 h-4 animate-spin flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-2 8l.7-.7M12 18.01l.01-.01M17.656 17.656l-.707-.707M18.01 12l-.01.01M17.656 6.344l-.707.707M12 6.01l.01-.01M6.344 6.344l.707.707M6.01 12l.01-.01M6.344 17.656l.707-.707"
            />
          </svg>
          <span>Mencari...</span>
        </>
      ) : (
        <span>Lokasi Saya</span>
      )}
    </button>
  );
};
