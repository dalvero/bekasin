/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/special-offers/page.tsx
"use client";

import { useState, useEffect } from "react";
import { FiGift, FiFilter, FiInbox, FiAlertTriangle } from "react-icons/fi";
import { ProductFromAPI } from "@/types"; // Asumsi tipe ini ada dan sesuai
import ProductCard from "@/app/components/products/ProductCard"; // Asumsi komponen kartu produk sudah dibuat

export default function SpecialOffersPage() {
  const [products, setProducts] = useState<ProductFromAPI[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<{ category: string }>({
    category: "all",
  });

  useEffect(() => {
    const fetchSpecialOffers = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // API ini perlu dibuat. Ia harus mengambil produk yang ditandai
        // 'special_offer' atau memiliki diskon.
        // const queryParams = new URLSearchParams({
        //   filter: 'special_offers',
        //   category: filter.category,
        //   limit: '20',
        // });

        // const res = await fetch(`/api/products?${queryParams.toString()}`);
        // Untuk sekarang, kita simulasi dengan mengambil produk biasa dan memberinya "diskon" fiktif
        const res = await fetch(`/api/products`);

        if (!res.ok) {
          throw new Error("Gagal memuat penawaran spesial.");
        }
        let data = await res.json();
        let productData = Array.isArray(data) ? data : data.data || [];

        // Simulasi "penawaran spesial" dengan menambahkan harga coret fiktif
        productData = productData
          .map((p: any, index: number) => ({
            ...p,
            // Tambahkan harga lama hanya untuk beberapa produk agar bervariasi
            originalPrice: index % 3 === 0 ? p.price * 1.25 : null,
          }))
          .sort(() => 0.5 - Math.random())
          .slice(0, 15); // Ambil 15 item acak untuk ditampilkan

        // Filter kategori di client-side (jika API belum support)
        if (filter.category !== "all") {
          productData = productData.filter(
            (p: any) =>
              p.category?.toLowerCase() === filter.category.toLowerCase()
          );
        }

        setProducts(productData);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    };

    fetchSpecialOffers();
  }, [filter]); // Re-fetch jika filter kategori berubah

  return (
    <div className="bg-gradient-to-b from-red-50 via-rose-50 to-white w-full min-h-screen mt-20 pt-10 pb-12">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-8 sm:mb-10">
          <FiGift className="mx-auto h-12 w-12 text-red-500 mb-2" />
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
            Penawaran Spesial
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-md text-gray-600">
            Jangan lewatkan kesempatan emas! Dapatkan barang bekas berkualitas
            dengan harga terbaik hanya di sini.
          </p>
        </header>

        {/* Filter Bar */}
        <div className="flex justify-end items-center mb-6">
          <div className="flex items-center space-x-2 text-sm">
            <FiFilter className="text-gray-500" />
            <label
              htmlFor="category-filter"
              className="font-medium text-gray-700"
            >
              Kategori:
            </label>
            <select
              id="category-filter"
              value={filter.category}
              onChange={(e) =>
                setFilter({ ...filter, category: e.target.value })
              }
              className="pl-2 pr-8 py-1.5 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 text-sm"
            >
              <option value="all">Semua Kategori</option>
              <option value="Elektronik">Elektronik</option>
              <option value="Fashion Pria">Fashion Pria</option>
              <option value="Fashion Wanita">Fashion Wanita</option>
              <option value="Rumah Tangga">Rumah Tangga</option>
            </select>
          </div>
        </div>

        {/* Konten Produk */}
        {isLoading ? (
          <div className="w-full">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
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
          </div>
        ) : error ? (
          <div className="text-center py-10 text-red-600 bg-red-100 p-4 rounded-md">
            <FiAlertTriangle className="mx-auto h-8 w-8 mb-2" />
            <p className="font-semibold">Oops! Terjadi Kesalahan</p>
            <p>{error}</p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {products.map((product) => (
              // Gunakan Komponen ProductCard
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center w-full py-16">
            <FiInbox className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              Belum Ada Penawaran Spesial
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Saat ini belum ada penawaran spesial untuk kategori ini. Cek
              kembali nanti!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
