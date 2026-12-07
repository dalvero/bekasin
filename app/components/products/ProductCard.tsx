/* eslint-disable @typescript-eslint/no-unused-vars */
// app/components/products/ProductCard.tsx
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiHeart, FiShare2, FiShoppingCart } from "react-icons/fi";
import { useCartStore } from "@/app/store/cartStore";
import { toast } from "react-hot-toast";

// Extend the addToCart type to include store info
interface AddToCartProduct {
  id: string;
  title: string;
  price: number;
  image: string | null;
  slug?: string;
  storeId?: string;
  storeName?: string;
  storeImage?: string;
}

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
    storeId?: string;
    storeName?: string;
    storeImage?: string;
    sellerInfo?: {
      name: string;
    };
  };
  // Optional props for wishlist functionality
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
  const addToCart = useCartStore((state) => state.addToCart);

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (onWishlistToggle) {
      onWishlistToggle(product.id);
    } else {
      // Default wishlist functionality
      try {
        const method = isInWishlist ? "DELETE" : "POST";
        const response = await fetch("/api/wishlist", {
          method,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId: product.id,
            productName: product.title,
            productImage:
              product.images?.[0]?.url || "/images/placeholder-product.svg",
            price: product.price,
            sellerName: product.sellerName || product.storeName,
          }),
        });

        if (!response.ok) throw new Error("Failed to update wishlist");

        toast.success(
          isInWishlist ? "Dihapus dari wishlist!" : "Ditambahkan ke wishlist!"
        );
      } catch (error) {
        toast.error("Gagal mengupdate wishlist");
      }
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const cartProduct: AddToCartProduct = {
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images?.[0]?.url || null,
      slug: product.slug,
      storeId: product.storeId || product.id,
      storeName:
        product.storeName ||
        product.sellerName ||
        product.sellerInfo?.name ||
        "Toko Tidak Diketahui",
      storeImage: product.storeImage,
    };

    addToCart(cartProduct);
    toast.success("Produk ditambahkan ke keranjang!");
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Cek produk menarik: ${product.title}`,
          url: `${window.location.origin}/products/${product.slug}`,
        });
      } catch (err) {
        console.error("Error sharing product:", err);
        toast.error("Gagal membagikan produk");
      }
    } else {
      try {
        await navigator.clipboard.writeText(
          `${window.location.origin}/products/${product.slug}`
        );
        toast.success("Link produk disalin!");
      } catch {
        toast.error("Gagal menyalin link");
      }
    }
  };

  const formatPrice = (price: number) => {
    if (price >= 1000000) {
      return `${(price / 1000000).toFixed(1)}jt`;
    }
    if (price >= 1000) {
      return `${(price / 1000).toFixed(0)}rb`;
    }
    return price.toLocaleString("id-ID");
  };

  return (
    <div className="group relative">
      {/* SVG Condition Label - Outside Card */}
      {product.condition && (
        <div className="absolute top-24 -left-2 flex items-center z-10 pointer-events-none">
          <Image
            src={`/images/pita-${product.condition.toUpperCase().replace("_", "-")}.svg`}
            alt="info"
            width={90}
            height={38}
            className="relative"
          />
          <span className="absolute inset-0 flex items-center justify-center text-white text-[10px] mt-1 font-medium">
            {product.condition.toUpperCase().replace("_", " ")}
          </span>
        </div>
      )}

      {/* Product Card */}
      <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full">
        <Link
          href={`/products/${product.slug || product.id}`}
          className="flex flex-col h-full cursor-pointer"
        >
          {/* Image Container */}
          <div className="relative aspect-square bg-gray-50 overflow-hidden">
            <Image
              src={
                product.images?.[0]?.url || "/images/placeholder-product.svg"
              }
              alt={product.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              priority={index < 4}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/images/placeholder-product.svg";
              }}
            />

            {/* Overlay Actions - Show on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Top Actions */}
            <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-300">
              {!hideWishlistButton && (
                <button
                  onClick={handleWishlistClick}
                  className={`p-2 rounded-full shadow-md backdrop-blur-sm transition-all duration-200 ${
                    isInWishlist
                      ? "bg-red-500 text-white"
                      : "bg-white/90 text-gray-600 hover:bg-red-50 hover:text-red-500"
                  }`}
                  title={
                    isInWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"
                  }
                >
                  <FiHeart
                    size={14}
                    fill={isInWishlist ? "currentColor" : "none"}
                  />
                </button>
              )}
              <button
                onClick={handleShare}
                className="p-2 rounded-full shadow-md backdrop-blur-sm bg-white/90 text-gray-600 hover:bg-blue-50 hover:text-blue-500 transition-all duration-200"
                title="Bagikan"
              >
                <FiShare2 size={14} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-3 flex flex-col flex-grow">
            {/* Category */}
            {product.category && (
              <span className="inline-block self-start px-2 py-0.5 bg-teal-50 text-teal-700 text-[10px] font-medium rounded-full mb-2">
                {product.category}
              </span>
            )}

            {/* Title */}
            <h3
              className="text-sm font-medium text-gray-800 group-hover:text-teal-600 transition-colors mb-1 line-clamp-2 leading-snug"
              title={product.title}
            >
              {product.title}
            </h3>

            {/* Seller */}
            {(product.sellerInfo ||
              product.sellerName ||
              product.storeName) && (
              <p className="text-xs text-gray-400 mb-2 truncate">
                {product.sellerInfo?.name ||
                  product.sellerName ||
                  product.storeName ||
                  "Toko Terpercaya"}
              </p>
            )}

            {/* Price */}
            <div className="mt-auto">
              <p className="text-base font-bold text-red-600">
                Rp {product.price.toLocaleString("id-ID")}
              </p>
            </div>
          </div>

          {/* Add to Cart Button */}
          <div className="px-3 pb-3">
            <button
              onClick={handleAddToCart}
              className="w-full bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white text-xs font-medium py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.98]"
            >
              <FiShoppingCart size={13} />
              <span>Tambah Keranjang</span>
            </button>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
