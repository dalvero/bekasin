// app/products/[slug]/components/ProductPrimaryInfo.tsx
"use client";

import RatingStars from "@/app/components/ui/RatingStars"; // Impor dari UI global
// Impor tipe-tipe yang dibutuhkan dari global types
// eslint-disable-next-line @typescript-eslint/no-unused-vars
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
    <div className={`space-y-4 sm:space-y-5 ${className}`}>
      {/* Product Title - Mobile optimized */}
      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
        {product.title}
      </h1>

      {/* Rating & Stats - Mobile friendly flex */}
      <div className="flex items-center gap-x-2 sm:gap-x-3 gap-y-1 flex-wrap text-sm sm:text-base">
        <RatingStars rating={product.rating} />
        {product.reviewCount > 0 && (
          <a // Pertimbangkan menggunakan Link dari next/link jika ini navigasi internal
            href="#product-reviews" // Ini akan scroll ke elemen dengan id="product-reviews"
            className="text-sm text-blue-600 hover:underline cursor-pointer"
          >
            ({product.reviewCount} Ulasan)
          </a>
        )}
        {/* <span className="text-sm text-gray-500">Terjual {product.soldCount || 'N/A'}</span> */}
        <span className="text-sm text-gray-500">
          Dilihat {product.views} kali
        </span>
      </div>

      {/* Price - Mobile responsive */}
      <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-red-600 py-1 sm:py-2">
        Rp {product.price.toLocaleString("id-ID")}
      </p>

      {/* Variant Selector - Mobile optimized */}
      {product.variants && product.variants.length > 0 && (
        <div className="py-2">
          <ProductVariantSelector
            variants={product.variants} // Teruskan semua grup varian
            selectedVariants={selectedVariants} // Teruskan varian yang terpilih dari parent
            onVariantSelect={onVariantSelect} // Teruskan handler dari parent
          />
        </div>
      )}

      {/* Product Info - Mobile responsive grid */}
      <div className="text-sm text-gray-600 pt-3 sm:pt-4 border-t border-gray-100 mt-3 sm:mt-4">
        <h4 className="font-semibold text-gray-700 mb-2 sm:mb-3">
          Informasi Produk:
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 sm:gap-y-2">
          <p className="flex justify-between sm:block">
            <strong>Kondisi:</strong>{" "}
            <span className="capitalize">
              {product.condition.replace(/_/g, " ").toLowerCase()}
            </span>
          </p>
          {product.brand && (
            <p className="flex justify-between sm:block">
              <strong>Merek:</strong> <span>{product.brand}</span>
            </p>
          )}
          <p className="flex justify-between sm:block">
            <strong>Kategori:</strong> <span>{product.category}</span>
          </p>
          {product.subcategory && (
            <p className="flex justify-between sm:block">
              <strong>Sub-Kategori:</strong> <span>{product.subcategory}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductPrimaryInfo;
