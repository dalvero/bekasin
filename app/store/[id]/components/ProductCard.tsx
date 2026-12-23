// app/store/[id]/components/ProductCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { FiHeart, FiShare2, FiMapPin } from "react-icons/fi";
import { showToast } from "@/app/components/CustomToast";
import { startNavigationProgress } from "@/app/components/NavigationProgress";
import { ProductItem } from "../page";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const CONDITION_BADGE_STYLES: Record<string, string> = {
  NEW_SEALED: "bg-emerald-500 text-white",
  LIKE_NEW: "bg-sky-500 text-white",
  VERY_GOOD: "bg-purple-500 text-white",
  GOOD: "bg-amber-500 text-white",
  FAIR: "bg-gray-500 text-white",
};

interface StoreDisplayProductCardProps {
  product: ProductItem;
  index?: number;
  initialInWishlist?: boolean;
}

export default function StoreDisplayProductCard({
  product,
  index = 0,
  initialInWishlist = false,
}: StoreDisplayProductCardProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [isInWishlist, setIsInWishlist] = useState(initialInWishlist);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    setIsInWishlist(initialInWishlist);
  }, [initialInWishlist]);

  const {
    id,
    title,
    price,
    images,
    slug,
    category,
    condition,
    sellerInfo,
    locationCity,
  } = product;

  const displayImage =
    images && images.length > 0
      ? typeof images[0] === "string"
        ? images[0]
        : (images[0] as { url: string }).url
      : "/images/placeholder-product.svg";
  const productLink = slug ? `/products/${slug}` : id ? `/products/${id}` : "#";
  const conditionStyle =
    (condition && CONDITION_BADGE_STYLES[condition]) ||
    "bg-teal-600 text-white";
  const shortLocation = locationCity || "Kota Malang";

  const handleWishlist = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user) {
      showToast(
        "Silakan login terlebih dahulu untuk menggunakan wishlist",
        "error"
      );
      startNavigationProgress();
      router.push("/login");
      return;
    }

    if (wishlistLoading) return;
    setWishlistLoading(true);

    try {
      if (isInWishlist) {
        const res = await fetch(`/api/wishlist?productId=${id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Gagal menghapus dari wishlist");
        setIsInWishlist(false);
        showToast("Produk dihapus dari wishlist!", "success");
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: id }),
        });
        if (res.ok) {
          setIsInWishlist(true);
          showToast("Produk ditambahkan ke wishlist!", "success");
        } else {
          const errorData = await res.json().catch(() => ({}));
          if (errorData.error === "Product already in wishlist") {
            setIsInWishlist(true);
            showToast("Produk sudah ada di wishlist!", "error");
          } else {
            throw new Error(errorData.error || "Gagal menambahkan ke wishlist");
          }
        }
      }
    } catch (error) {
      console.error("Error handling wishlist:", error);
      showToast("Terjadi kesalahan saat memproses wishlist", "error");
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleShare = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}${productLink}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Cek produk menarik: ${title}`,
          url,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      showToast("Link produk disalin!", "success");
    } catch {
      showToast("Gagal menyalin link", "error");
    }
  };

  return (
    <div className="relative h-full group">
      {condition && (
        <span
          className={`absolute top-2 -left-1 z-20 pointer-events-none px-2 py-0.5 text-[9px] font-semibold tracking-wide uppercase rounded-r-full rounded-tl-md shadow-xs ${conditionStyle}`}
        >
          {condition.replace(/_/g, " ")}
        </span>
      )}

      <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={handleWishlist}
          disabled={wishlistLoading}
          className={`product-action-button cursor-pointer p-1.5 bg-white/95 rounded-full shadow-xs transition-colors ${
            isInWishlist
              ? "bg-red-50 text-red-500 hover:bg-red-100"
              : "hover:bg-red-50 text-gray-500 hover:text-red-500"
          } ${wishlistLoading ? "opacity-50 cursor-not-allowed" : ""}`}
          title={isInWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
        >
          <FiHeart size={13} fill={isInWishlist ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="product-action-button cursor-pointer p-1.5 bg-white/95 rounded-full shadow-xs hover:bg-blue-50 text-gray-500 hover:text-blue-500 transition-colors"
          title="Bagikan"
        >
          <FiShare2 size={13} />
        </button>
      </div>

      <Link
        href={productLink}
        className="bg-white rounded-lg hover:shadow-md transition-all duration-200 flex flex-col h-full overflow-hidden border border-gray-100"
      >
        <div className="relative w-full aspect-square bg-gray-50 overflow-hidden rounded-t-lg">
          <Image
            src={displayImage}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, 200px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            priority={index < 4}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "/images/placeholder-product.svg";
            }}
          />
        </div>

        <div className="p-2.5 flex flex-col flex-grow">
          {category && (
            <span className="text-[10px] font-medium text-teal-600 mb-0.5 truncate">
              {category}
            </span>
          )}
          <h2
            className="text-xs font-medium text-gray-800 group-hover:text-teal-600 transition-colors mb-1 min-h-[32px] overflow-hidden"
            title={title}
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              wordBreak: "break-word",
              lineHeight: "1.3",
            }}
          >
            {title}
          </h2>
          <p className="text-sm font-bold text-red-600 mb-1.5">
            Rp {price.toLocaleString("id-ID")}
          </p>
          {sellerInfo && (
            <p
              className="text-[11px] text-gray-500 truncate"
              title={sellerInfo.name || "Toko Terpercaya"}
            >
              {sellerInfo.name || "Toko Terpercaya"}
            </p>
          )}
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
}
