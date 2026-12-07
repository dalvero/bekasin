/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
// app/store/[id]/components/ProductCard.tsx
"use client";

import Image from "next/image";
import { FiShoppingCart, FiHeart, FiShare2 } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { CustomToast } from "@/app/components/CustomToast";
import { useCartStore } from "@/app/store/cartStore";
import { ProductItem } from "../page";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface StoreDisplayProductCardProps {
  product: ProductItem;
  index?: number;
}

export default function StoreDisplayProductCard({
  product,
  index = 0,
}: StoreDisplayProductCardProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    setMounted(true);
    if (session?.user) {
      checkWishlistStatus();
    }
  }, [session]);

  const checkWishlistStatus = async () => {
    if (!session?.user) return;

    try {
      const response = await fetch("/api/wishlist");
      if (response.ok) {
        const data = await response.json();
        const wishlistItems = data.wishlist || [];
        setIsInWishlist(
          wishlistItems.some((item: any) => item.productId === product.id)
        );
      }
    } catch (error) {
      console.error("Error checking wishlist status:", error);
    }
  };

  if (!mounted) {
    return null;
  }

  const {
    id,
    title,
    price,
    images,
    slug,
    category,
    condition,
    sellerInfo,
    storeId,
    storeName,
    storeImage,
  } = product;

  const displayImage =
    images && images.length > 0
      ? typeof images[0] === "string"
        ? images[0]
        : (images[0] as { url: string }).url
      : "/images/placeholder-product.svg";
  const productLink = slug ? `/products/${slug}` : id ? `/products/${id}` : "#";

  const handleProductClick = (e?: React.MouseEvent<HTMLDivElement>) => {
    if (
      e &&
      (e.target as HTMLElement).closest("button.product-action-button")
    ) {
      return;
    }
    router.push(productLink);
  };

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    addToCart({
      id: id,
      title: title,
      price: price,
      image: displayImage,
      slug: slug || id,
      storeId: storeId || id,
      storeName: storeName || sellerInfo?.name || "Toko Tidak Diketahui",
      storeImage: storeImage,
    });

    toast.custom(
      (t) => (
        <CustomToast
          t={t}
          message={`${title} ditambahkan ke keranjang!`}
          type="success"
        />
      ),
      {
        duration: 3000,
        position: "top-right",
      }
    );
  };

  const handleWishlist = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    // Check if user is authenticated
    if (!session?.user) {
      toast.custom(
        (t) => (
          <CustomToast
            t={t}
            message="Silakan login terlebih dahulu untuk menggunakan wishlist"
            type="error"
          />
        ),
        {
          duration: 3000,
          position: "top-right",
        }
      );
      router.push("/login");
      return;
    }

    // Prevent multiple clicks
    if (wishlistLoading) return;

    setWishlistLoading(true);

    try {
      if (isInWishlist) {
        // Remove from wishlist
        const res = await fetch(`/api/wishlist?productId=${id}`, {
          method: "DELETE",
        });

        if (res.ok) {
          setIsInWishlist(false);
          toast.custom(
            (t) => (
              <CustomToast
                t={t}
                message="Produk dihapus dari wishlist!"
                type="success"
              />
            ),
            {
              duration: 2000,
              position: "top-right",
            }
          );
        } else {
          throw new Error("Gagal menghapus dari wishlist");
        }
      } else {
        // Add to wishlist
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ productId: id }),
        });

        if (res.ok) {
          setIsInWishlist(true);
          toast.custom(
            (t) => (
              <CustomToast
                t={t}
                message="Produk ditambahkan ke wishlist!"
                type="success"
              />
            ),
            {
              duration: 2000,
              position: "top-right",
            }
          );
        } else {
          const errorData = await res.json();
          if (errorData.error === "Product already in wishlist") {
            toast.custom(
              (t) => (
                <CustomToast
                  t={t}
                  message="Produk sudah ada di wishlist!"
                  type="error"
                />
              ),
              {
                duration: 2000,
                position: "top-right",
              }
            );
          } else {
            throw new Error(errorData.error || "Gagal menambahkan ke wishlist");
          }
        }
      }
    } catch (error) {
      console.error("Error handling wishlist:", error);
      toast.custom(
        (t) => (
          <CustomToast
            t={t}
            message="Terjadi kesalahan saat memproses wishlist"
            type="error"
          />
        ),
        {
          duration: 2000,
          position: "top-right",
        }
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleShare = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: `Cek produk menarik: ${title}`,
          url: `${window.location.origin}${productLink}`,
        });
      } catch (err) {
        console.error("Error sharing product:", err);
        toast.custom(
          (t) => (
            <CustomToast t={t} message="Gagal membagikan produk" type="error" />
          ),
          {
            duration: 2000,
            position: "top-right",
          }
        );
      }
    } else {
      try {
        await navigator.clipboard.writeText(
          `${window.location.origin}${productLink}`
        );
        toast.custom(
          (t) => (
            <CustomToast t={t} message="Link produk disalin!" type="success" />
          ),
          {
            duration: 2000,
            position: "top-right",
          }
        );
      } catch {
        toast.custom(
          (t) => (
            <CustomToast t={t} message="Gagal menyalin link" type="error" />
          ),
          {
            duration: 2000,
            position: "top-right",
          }
        );
      }
    }
  };

  return (
    <div className="relative">
      {/* SVG Condition Label - Outside Card */}
      {condition && (
        <div className="absolute top-28 -left-2 flex items-center z-50 pointer-events-none">
          <Image
            src={`/images/pita-${condition.toLowerCase().replace("_", "-")}.svg`}
            alt="info"
            width={105}
            height={45}
            className="relative"
          />
          <span className="absolute inset-0 flex items-center justify-center text-white text-[12px] mt-1 font-medium">
            {condition.replace("_", " ")}
          </span>
        </div>
      )}

      {/* Product Card */}
      <div className="bg-white rounded-lg hover:shadow-lg transition-all duration-300 flex flex-col h-80 overflow-hidden border border-gray-50">
        <div
          onClick={handleProductClick}
          className="flex flex-col h-full cursor-pointer group relative"
        >
          <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleWishlist}
              disabled={wishlistLoading}
              className={`product-action-button p-1.5 bg-white rounded-full shadow-sm transition-colors ${
                isInWishlist
                  ? "bg-red-50 text-red-500 hover:bg-red-100"
                  : "hover:bg-red-50 text-gray-500 hover:text-red-500"
              } ${wishlistLoading ? "opacity-50 cursor-not-allowed" : ""}`}
              title={
                isInWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"
              }
            >
              <FiHeart
                size={14}
                fill={isInWishlist ? "currentColor" : "none"}
              />
            </button>
            <button
              onClick={handleShare}
              className="product-action-button p-1.5 bg-white rounded-full shadow-sm hover:bg-blue-50 text-gray-500 hover:text-blue-500 transition-colors"
              title="Bagikan"
            >
              <FiShare2 size={14} />
            </button>
          </div>

          <div className="relative w-full aspect-square bg-gray-50 overflow-hidden rounded-t-lg">
            <Image
              src={displayImage}
              alt={title}
              layout="fill"
              objectFit="cover"
              className="group-hover:scale-105 transition-transform duration-500"
              priority={index < 4}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/images/placeholder-product.svg";
              }}
            />
          </div>

          <div className="p-2.5 flex flex-col flex-grow">
            {category && (
              <span className="text-xs text-teal-600 mb-1">{category}</span>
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
            {sellerInfo && (
              <p
                className="text-xs text-gray-500 mb-1 overflow-hidden whitespace-nowrap"
                style={{ textOverflow: "ellipsis" }}
                title={sellerInfo?.name || "Toko Terpercaya"}
              >
                {sellerInfo?.name || "Toko Terpercaya"}
              </p>
            )}
            <p className="text-sm font-bold text-red-600 mt-2 sm:mt-2 mb-0.5">
              Rp {price.toLocaleString("id-ID")}
            </p>
          </div>

          <button
            onClick={handleAddToCart}
            className="product-action-button bg-gradient-to-r from-[#129990] to-[#096B68] hover:from-[#00778b] hover:to-[#009b96] text-white text-xs font-medium py-1.5 px-2 mx-2.5 mb-2.5 rounded-md flex items-center justify-center transition-colors gap-1"
          >
            Tambah Keranjang
          </button>
        </div>
      </div>
    </div>
  );
}
