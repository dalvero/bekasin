// app/products/[slug]/components/ProductPrimaryInfo.tsx
"use client";

import RatingStars from "@/app/components/ui/RatingStars"; // Impor dari UI global
// Impor tipe-tipe yang dibutuhkan dari global types
import type { ProductData, VariantOption, VariantGroup } from "@/types"; // Pastikan path ini benar
// Impor komponen ProductVariantSelector
import ProductVariantSelector from "./ProductVariantSelector"; // Path relatif karena dalam folder yang sama

interface ProductPrimaryInfoProps {
  product: Pick<
    // Hanya pick field yang benar-benar dibutuhkan oleh komponen INI
    ProductData,
    | "title"
    | "rating"
    | "reviewCount"
    | "views"
    | "price"
    | "variants" // Dibutuhkan untuk diteruskan ke ProductVariantSelector & ditampilkan jika selector tidak dipakai
    | "condition"
    | "category"
    | "subcategory"
    | "brand"
    // | "soldCount" // tambahkan 'soldCount' jika ada dan mau ditampilkan di sini
  >;
  selectedVariants: Record<string, VariantOption>; // Gunakan VariantOption dari global types
  onVariantSelect: (variantGroupName: string, option: VariantOption) => void; // Gunakan VariantOption dari global types
  className?: string;
}

const ProductPrimaryInfo = ({
  product,
  selectedVariants,
  onVariantSelect,
  className = "",
}: ProductPrimaryInfoProps) => {
  return (
    <div className={`space-y-2.5 ${className}`}>
      {/* Judul Produk */}
      <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">
        {product.title}
      </h1>

      {/* Rating & Statistik */}
      <div className="flex items-center gap-x-2.5 gap-y-1 flex-wrap text-xs sm:text-[13px] text-gray-600">
        <span>Dilihat {product.views} kali</span>
        <span className="text-gray-300">•</span>
        <div className="inline-flex items-center gap-1.5">
          <RatingStars rating={product.rating} starSize="text-xs" />
          <a
            href="#section-ulasan"
            className="text-teal-600 hover:text-teal-700 hover:underline font-medium cursor-pointer"
          >
            ({product.reviewCount} ulasan)
          </a>
        </div>
      </div>

      {/* Harga */}
      <p className="text-2xl sm:text-[26px] font-extrabold text-red-600 pt-0.5">
        Rp {product.price.toLocaleString("id-ID")}
      </p>

      {/* Pemilih Varian */}
      {product.variants && product.variants.length > 0 && (
        <div className="pt-2 border-t border-gray-100">
          <ProductVariantSelector
            variants={product.variants}
            selectedVariants={selectedVariants}
            onVariantSelect={onVariantSelect}
          />
        </div>
      )}
    </div>
  );
};

export default ProductPrimaryInfo;
