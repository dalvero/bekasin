// app/profile/wishlist/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { FiHeart, FiLoader } from "react-icons/fi";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import ProductCard from "@/app/components/products/ProductCard";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface WishlistItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  sellerName?: string;
  slug?: string;
  condition?: string;
  location?: string;
  rating?: number;
  storeId?: string;
  storeName?: string;
  storeImage?: string;
}

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedWishlist = getCache<WishlistItem[]>(userId, "wishlist");

  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>(
    cachedWishlist ?? []
  );
  const [isLoading, setIsLoading] = useState(!cachedWishlist);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status !== "authenticated" || !userId) return;

    const existing = getCache<WishlistItem[]>(userId, "wishlist");
    if (existing) {
      setWishlistItems(existing);
      setIsLoading(false);
    }

    const controller = new AbortController();
    const fetchWishlist = async () => {
      try {
        const response = await fetch("/api/wishlist", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Failed to fetch wishlist");
        const data = await response.json();
        const nextWishlist: WishlistItem[] = data.wishlist || [];
        setWishlistItems(nextWishlist);
        setCache<WishlistItem[]>(userId, "wishlist", nextWishlist);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (!existing) {
          toast.error("Gagal memuat daftar wishlist. Silakan coba lagi.");
          setWishlistItems([]);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchWishlist();
    return () => controller.abort();
  }, [status, router, userId, getCache, setCache]);

  const handleRemoveFromWishlist = async (itemId: string) => {
    try {
      const response = await fetch(`/api/wishlist?id=${itemId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to remove from wishlist");

      setWishlistItems((prev) => {
        const next = prev.filter((item) => item.id !== itemId);
        setCache<WishlistItem[]>(userId, "wishlist", next);
        return next;
      });
      toast.success("Produk berhasil dihapus dari wishlist!");
    } catch {
      toast.error("Gagal menghapus item dari wishlist. Silakan coba lagi.");
    }
  };

  const transformWishlistItemToProduct = (item: WishlistItem) => ({
    id: item.productId,
    slug: item.slug || item.productId,
    title: item.productName,
    price: item.price,
    images: [{ url: item.productImage }],
    condition: item.condition,
    sellerName: item.sellerName || item.storeName,
    location: item.location,
    rating: item.rating,
    storeId: item.storeId,
    storeName: item.storeName || item.sellerName,
    storeImage: item.storeImage,
  });

  if (status === "loading" || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[45vh]">
        <FiLoader className="w-6 h-6 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div>
          <h1 className="text-lg font-bold text-gray-800 flex items-center">
            <FiHeart className="mr-2 text-red-500 fill-current w-4 h-4" />
            Wishlist Saya
          </h1>
          <p className="text-xs text-gray-500">
            Barang yang Anda simpan untuk dilihat nanti
          </p>
        </div>
        {wishlistItems.length > 0 && (
          <span className="text-xs text-gray-500 font-medium">
            {wishlistItems.length} item
          </span>
        )}
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-10 rounded-lg border border-dashed border-gray-200">
          <FiHeart className="mx-auto w-9 h-9 text-gray-300 mb-2.5" />
          <h2 className="text-sm font-semibold text-gray-700 mb-1">
            Wishlist Anda kosong
          </h2>
          <p className="text-xs text-gray-500 mb-4 px-4">
            Simpan barang-barang yang Anda sukai di sini untuk dilihat nanti.
          </p>
          <Link
            href="/search?q="
            className="inline-flex items-center bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-medium py-1.5 px-4 rounded-lg transition-colors"
          >
            Mulai Berburu Barang
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {wishlistItems.map((item) => (
            <div key={item.id} className="relative">
              <ProductCard
                product={transformWishlistItemToProduct(item)}
                isInWishlist={true}
                onWishlistToggle={() => handleRemoveFromWishlist(item.id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
