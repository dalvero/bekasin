import React from "react";
import { FiPlay } from "react-icons/fi";

interface ActionButtonsProps {
  showStores: boolean;
  showPartners: boolean;
  loadingStores: boolean;
  loadingPartners: boolean;
  onToggleStore: () => void;
  onTogglePartner: () => void;
  onStartTour: () => void;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  showStores,
  showPartners,
  loadingStores,
  loadingPartners,
  onToggleStore,
  onTogglePartner,
  onStartTour,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-row gap-1.5">
      <button
        id="tombol-tampilkan-toko"
        type="button"
        onClick={onToggleStore}
        disabled={loadingStores}
        className="cursor-pointer h-8 px-3 bg-gradient-to-tl from-brand-dark to-brand hover:from-brand-hover hover:to-brand-hover-light text-white rounded-lg shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-xs font-medium relative z-[1]"
      >
        <span>
          {loadingStores
            ? "Memuat..."
            : showStores
              ? "Sembunyikan Toko"
              : "Tampilkan Toko"}
        </span>
      </button>

      <button
        id="tombol-tampilkan-mitra"
        type="button"
        onClick={onTogglePartner}
        disabled={loadingPartners}
        className="cursor-pointer h-8 px-3 bg-gradient-to-tl from-brand-dark to-brand hover:from-brand-hover hover:to-brand-hover-light text-white rounded-lg shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-xs font-medium relative z-[1]"
      >
        <span>
          {loadingPartners
            ? "Memuat..."
            : showPartners
              ? "Sembunyikan Mitra"
              : "Tampilkan Mitra"}
        </span>
      </button>

      <button
        id="tombol-mulai-tur"
        type="button"
        onClick={onStartTour}
        className="cursor-pointer h-8 px-3 bg-gradient-to-tl from-brand-dark to-brand hover:from-brand-hover hover:to-brand-hover-light text-white rounded-lg shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors duration-200 text-xs font-medium relative z-[1]"
      >
        <FiPlay className="w-3.5 h-3.5 fill-white flex-shrink-0" />
        <span>Tur</span>
      </button>

      <button
        type="button"
        disabled
        className="cursor-pointer h-8 px-3 bg-gradient-to-tl from-brand-dark to-brand text-white rounded-lg shadow-sm flex items-center justify-center whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-xs font-medium"
      >
        <span>Kolaborasi</span>
      </button>
    </div>
  );
};
