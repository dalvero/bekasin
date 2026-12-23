"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiHeart, FiShare2, FiMapPin } from "react-icons/fi";
import { showToast } from "@/app/components/CustomToast";

const CONDITION_BADGE_STYLES: Record<string, string> = {
  NEW_SEALED: "bg-emerald-500 text-white",
  LIKE_NEW: "bg-sky-500 text-white",
  VERY_GOOD: "bg-purple-500 text-white",
  GOOD: "bg-amber-500 text-white",
  FAIR: "bg-gray-500 text-white",
};

interface ProductCardProps {
  product: {
    id: string;
    slug?: string;
    title: string;
    price: number;
    images?: { url: string }[];
    condition?: string;
    sellerName?: string;
    category?: string;
    locationCity?: string | null;
    locationProvince?: string | null;
    storeId?: string;
    storeName?: string;
    storeImage?: string;
    sellerInfo?: {
      name: string;
    };
  };
  isInWishlist?: boolean;
  onWishlistToggle?: (productId: string) => void;
  hideWishlistButton?: boolean;
  index?: number;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isInWishlist = false,
  onWishlistToggle,
  hideWishlistButton = false,
  index = 0,
}) => {
  const normalizedCondition = product.condition?.toUpperCase().replace(/-/g, "_");
  const conditionStyle =
    (normalizedCondition && CONDITION_BADGE_STYLES[normalizedCondition]) ||
    "bg-teal-600 text-white";
  const shortLocation =
    product.locationCity || product.locationProvince || "Malang";
  const productHref = `/products/${product.slug || product.id}`;
  const sellerLabel =
    product.sellerInfo?.name ||
    product.sellerName ||
    product.storeName ||
    "Toko Terpercaya";

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (onWishlistToggle) {
      onWishlistToggle(product.id);
      return;
    }

    try {
      const response = await fetch(
        isInWishlist ? `/api/wishlist?productId=${product.id}` : "/api/wishlist",
        {
          method: isInWishlist ? "DELETE" : "POST",
          headers: isInWishlist
            ? undefined
            : { "Content-Type": "application/json" },
          body: isInWishlist
            ? undefined
            : JSON.stringify({ productId: product.id }),
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          showToast("Silakan login untuk menambahkan ke wishlist", "error");
          return;
        }
        throw new Error("Gagal memperbarui wishlist");
      }

      showToast(
        isInWishlist ? "Dihapus dari wishlist!" : "Ditambahkan ke wishlist!",
        "success"
      );
    } catch {
      showToast("Gagal memperbarui wishlist", "error");
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}${productHref}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Cek produk menarik: ${product.title}`,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Link produk disalin!", "success");
    } catch {
      showToast("Gagal menyalin link", "error");
    }
  };

  return (
    <div className="relative h-full w-full group">
      {normalizedCondition && (
        <span
          className={`absolute top-2 -left-1 z-20 pointer-events-none px-2 py-0.5 text-[9px] font-semibold tracking-wide uppercase rounded-r-full rounded-tl-md shadow-xs ${conditionStyle}`}
        >
          {normalizedCondition.replace(/_/g, " ")}
        </span>
      )}

      <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {!hideWishlistButton && (
          <button
            type="button"
            onClick={handleWishlistClick}
            className={`cursor-pointer p-1.5 bg-white/95 rounded-full shadow-xs transition-colors ${
              isInWishlist
                ? "bg-red-50 text-red-500 hover:bg-red-100"
                : "hover:bg-red-50 text-gray-500 hover:text-red-500"
            }`}
            title={isInWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
          >
            <FiHeart size={13} fill={isInWishlist ? "currentColor" : "none"} />
          </button>
        )}
        <button
          type="button"
          onClick={handleShare}
          className="cursor-pointer p-1.5 bg-white/95 rounded-full shadow-xs hover:bg-blue-50 text-gray-500 hover:text-blue-500 transition-colors"
          title="Bagikan"
        >
          <FiShare2 size={13} />
        </button>
      </div>

      <Link
        href={productHref}
        className="bg-white rounded-lg hover:shadow-md transition-all duration-200 flex flex-col h-full overflow-hidden border border-gray-100"
      >
        <div className="relative w-full aspect-square bg-gray-50 overflow-hidden rounded-t-lg">
          <Image
            src={product.images?.[0]?.url || "/images/placeholder-product.svg"}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 200px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            priority={index < 4}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "/images/placeholder-product.svg";
            }}
          />
        </div>

        <div className="p-2.5 flex flex-col flex-grow">
          {product.category && (
            <span className="text-[10px] font-medium text-teal-600 mb-0.5 truncate">
              {product.category}
            </span>
          )}
          <h3
            className="text-xs font-medium text-gray-800 group-hover:text-teal-600 transition-colors mb-1 min-h-[32px] overflow-hidden"
            title={product.title}
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              wordBreak: "break-word",
              lineHeight: "1.3",
            }}
          >
            {product.title}
          </h3>
          <p className="text-sm font-bold text-red-600 mb-1.5">
            Rp {product.price.toLocaleString("id-ID")}
          </p>
          <p
            className="text-[11px] text-gray-500 truncate"
            title={sellerLabel}
          >
            {sellerLabel}
          </p>
          <div
            className="mt-auto pt-1 flex items-center gap-1 text-[11px] text-gray-500"
            title={shortLocation}
          >
            <FiMapPin className="w-3 h-3 text-teal-600 shrink-0" />
            <span className="truncate">{shortLocation}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
