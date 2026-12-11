import React, { useState } from "react";
import { LayerConfig } from "@/app/maps/types/map.types";
import Image from "next/image";

interface LayerControlProps {
  layers: LayerConfig[];
  onToggleLayer: (layerId: string) => void;
}

export const LayerControl: React.FC<LayerControlProps> = ({
  layers,
  onToggleLayer,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-block w-full lg:w-auto" id="fitur-kontrol-layer">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer w-full lg:w-auto h-8 px-3 text-white bg-gradient-to-tl from-brand-dark to-brand hover:from-brand-hover hover:to-brand-hover-light rounded-lg shadow-sm flex items-center justify-between gap-2 whitespace-nowrap transition-colors duration-200"
      >
        <span className="font-medium text-xs">Informasi Peta</span>
        <svg
          className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1.5 bg-white rounded-xl shadow-lg border border-gray-100 min-w-[210px] w-full z-50 overflow-hidden">
          {layers.map((layer) => (
            <div
              key={layer.id}
              className="p-3 hover:bg-gray-100 cursor-pointer flex items-center gap-3 border-b last:border-b-0 border-gray-100"
              onClick={() => onToggleLayer(layer.id)}
            >
              <input
                type="checkbox"
                checked={layer.isActive}
                readOnly
                className="w-4 h-4 text-blue-600"
              />
              <Image
                src={layer.icon}
                alt={layer.name}
                width={24}
                height={24}
                className="w-6 h-6"
              />
              <span className="text-sm">{layer.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
