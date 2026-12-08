// app/new-arrivals/page.tsx
"use client";

import { useState, useEffect } from "react";
import { FiClock, FiFilter, FiInbox, FiStar, FiHeart } from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";

// Interface sesuai dengan API response
interface TransformedProductListItem {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: { id: string; url: string }[];
  category: string;
  condition: string;
  sellerInfo: {
    id: string;
    name: string;
    logoUrl: string | null;
    storeSlug?: string | null;
  };
}

export default function NewArrivalsPage() {
  const [products, setProducts] = useState<TransformedProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter state (bisa dikembangkan)
  const [filter, setFilter] = useState<{
    sort: "newest" | "price_asc" | "price_desc";
  }>({ sort: "newest" });

  useEffect(() => {
    const fetchNewArrivals = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // const res = await fetch(`/api/products?${queryParams.toString()}`);
        // Untuk sekarang, kita tetap pakai /api/products karena sudah di-sort by createdAt desc
        const res = await fetch(`/api/products`);

        if (!res.ok) {
          throw new Error("Gagal memuat produk terbaru.");
        }
        const data = await res.json();
        // API sudah return array TransformedProductListItem
        const productData: TransformedProductListItem[] = Array.isArray(data)
          ? data
          : [];

        // Contoh sorting di client-side (jika API belum support)
        if (filter.sort === "price_asc") {
          productData.sort(
            (a: TransformedProductListItem, b: TransformedProductListItem) =>
              a.price - b.price
          );
        } else if (filter.sort === "price_desc") {
          productData.sort(
            (a: TransformedProductListItem, b: TransformedProductListItem) =>
              b.price - a.price
          );
        }
        // 'newest' sudah default dari API

        setProducts(productData);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    };

    fetchNewArrivals();
  }, [filter]); // Re-fetch jika filter berubah

  const handleWishlistClick = (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();
    // Tambahkan fungsi wishlist di sini
    console.log("Added to wishlist:", productId);
  };

  return (
    <div className="bg-gray-50 w-full min-h-screen mt-20 pt-10 pb-12">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-8 sm:mb-10">
          <FiClock className="mx-auto h-12 w-12 text-teal-500 mb-2" />
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
            Produk Terbaru
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-md text-gray-600">
            Temukan barang-barang bekas berkualitas yang baru saja ditambahkan
            oleh para penjual di Bekasin.
          </p>
        </header>

        {/* Bar Filter */}
        <div className="flex justify-end items-center mb-6">
          <div className="flex items-center space-x-2 text-sm">
            <FiFilter className="text-gray-500" />
            <label htmlFor="sort-filter" className="font-medium text-gray-700">
              Urutkan:
            </label>
            <select
              id="sort-filter"
              value={filter.sort}
              onChange={(e) =>
                setFilter({
                  ...filter,
                  sort: e.target.value as "newest" | "price_asc" | "price_desc",
                })
              }
              className="pl-2 pr-8 py-1.5 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-sm"
            >
              <option value="newest">Paling Baru</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Konten Produk */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {/* Loading skeleton dengan konsistensi max-w-8xl */}
            {Array(12)
              .fill(0)
              .map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl shadow-sm flex flex-col overflow-hidden h-full"
                >
                  <div className="relative w-full h-48 bg-gray-200 animate-pulse"></div>
                  <div className="p-4 flex flex-col flex-grow">
                    <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4 mb-2"></div>
                    <div className="flex items-center mt-2 mb-1">
                      <div className="h-3 bg-gray-200 animate-pulse rounded w-12"></div>
                      <span className="mx-2 text-gray-300">•</span>
                      <div className="h-3 bg-gray-200 animate-pulse rounded w-16"></div>
                    </div>
                    <div className="h-3 bg-gray-200 animate-pulse rounded w-20 mt-1 mb-3"></div>
                    <div className="mt-auto pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="h-5 bg-gray-200 animate-pulse rounded w-24"></div>
                        <div className="h-3 bg-gray-200 animate-pulse rounded w-20"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        ) : error ? (
          <div className="text-center py-10 text-red-600 bg-red-100 p-4 rounded-md">
            <p className="font-semibold">Oops! Terjadi Kesalahan</p>
            <p>{error}</p>
          </div>
        ) : products.length > 0 ? (
          // Grid dengan maksimal 6 kolom (xl:grid-cols-6)
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden group h-full product-card cursor-pointer"
              >
                <Link
                  href={`/products/${product.slug || product.id}`}
                  className="block h-full"
                >
                  <div className="relative w-full h-48 bg-gray-100 overflow-hidden">
                    <Image
                      src={
                        product.images.length > 0
                          ? product.images[0].url
                          : "/images/placeholder-product.svg"
                      }
                      alt={product.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Badge kondisi */}
                    <span
                      className={`absolute top-2 left-2 text-xs px-2 py-1 rounded-full font-medium ${
                        product.condition === "new"
                          ? "bg-green-500 text-white"
                          : product.condition === "like-new"
                            ? "bg-blue-500 text-white"
                            : "bg-gray-700 text-white"
                      }`}
                    >
                      {product.condition === "new"
                        ? "Baru"
                        : product.condition === "like-new"
                          ? "Seperti Baru"
                          : "Bekas"}
                    </span>

                    {/* Tombol wishlist */}
                    <button
                      className="absolute top-2 right-2 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full text-gray-600 hover:text-red-500 transition-colors"
                      onClick={(e) => handleWishlistClick(e, product.id)}
                      aria-label="Tambah ke Wishlist"
                    >
                      <FiHeart className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    <div className="flex items-start justify-between">
                      <h3 className="text-md font-medium text-gray-800 group-hover:text-teal-600 line-clamp-2 transition-colors">
                        {product.title}
                      </h3>
                    </div>

                    <div className="flex items-center mt-2 mb-1">
                      <div className="flex items-center text-yellow-500">
                        <FiStar className="fill-current w-4 h-4" />
                        <span className="ml-1 text-xs text-gray-600">4.5</span>
                      </div>
                      <span className="mx-2 text-gray-300">•</span>
                      <p className="text-xs text-gray-500 truncate">
                        {product.sellerInfo.name}
                      </p>
                    </div>

                    <p className="text-xs text-gray-500 mt-1 mb-3">
                      {product.category}
                    </p>

                    <div className="mt-auto pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-bold text-red-600">
                          Rp {product.price.toLocaleString("id-ID")}
                        </p>
                        <span className="text-xs text-gray-500 line-through">
                          Rp{" "}
                          {Math.round(product.price * 1.2).toLocaleString(
                            "id-ID"
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <FiInbox className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              Belum Ada Produk Baru
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Coba kembali lagi nanti untuk melihat koleksi terbaru kami.
            </p>
          </div>
        )}

        {/* TODO: Implementasi tombol "Load More" atau Infinite Scroll */}
      </div>
    </div>
  );
}
