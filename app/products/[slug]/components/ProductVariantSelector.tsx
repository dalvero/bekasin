// app/products/[slug]/components/ProductVariantSelector.tsx
"use client";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { VariantGroup, VariantOption, ProductData } from "@/types"; // Pastikan tipe ini ada

interface ProductVariantSelectorProps {
  variants?: VariantGroup[]; // Daftar semua grup varian dan opsinya
  selectedVariants: Record<string, VariantOption>; // Varian yang saat ini dipilih user
  onVariantSelect: (variantGroupName: string, option: VariantOption) => void;
  className?: string;
  // Tambahkan productStock jika perlu validasi stok per varian di sini
  // productStock?: number;
}

const ProductVariantSelector = ({
  variants,
  selectedVariants,
  onVariantSelect,
  className = "",
}: ProductVariantSelectorProps) => {
  if (!variants || variants.length === 0) {
    return null; // Tidak ada varian untuk dipilih
  }

  return (
    <div className={`space-y-3 sm:space-y-4 ${className}`}>
      {variants.map((variantGroup) => (
        <div key={variantGroup.name}>
          <h4 className="text-sm font-medium text-gray-700 mb-2 sm:mb-3">
            {variantGroup.name}:
            <span className="text-gray-500 font-normal ml-1">
              {selectedVariants[variantGroup.name]?.name ||
                `Pilih ${variantGroup.name.toLowerCase()}`}
            </span>
          </h4>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {variantGroup.options.map((option) => {
              const isSelected =
                selectedVariants[variantGroup.name]?.id === option.id;
              const isDisabled = false;
              return (
                <button
                  key={option.id}
                  onClick={() => onVariantSelect(variantGroup.name, option)}
                  disabled={isDisabled}
                  className={`px-3 py-2 sm:px-4 sm:py-2.5 rounded-md border text-xs sm:text-sm transition-all duration-200 min-w-0 flex-shrink-0
                    ${
                      isSelected
                        ? "border-blue-500 bg-blue-50 text-blue-600 ring-1 ring-blue-500 shadow-sm"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:shadow-sm"
                    }
                    ${isDisabled ? "opacity-50 cursor-not-allowed" : "active:scale-95"}`}
                  aria-pressed={isSelected}
                >
                  <span className="truncate">{option.name}</span>
                  {option.additionalPrice > 0 && (
                    <span className="ml-1 text-xs text-gray-500 whitespace-nowrap">
                      (+Rp
                      {option.additionalPrice.toLocaleString("id-ID")})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductVariantSelector;
