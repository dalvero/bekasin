// app/bestsellers/page.tsx
"use client";

import { useState, useEffect } from "react";
import { FiAward, FiFilter, FiInbox, FiAlertTriangle } from "react-icons/fi";
import { ProductFromAPI } from "@/types";
import ProductCard from "@/app/components/products/ProductCard";

export default function BestsellersPage() {
  const [products, setProducts] = useState<ProductFromAPI[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<{
    timeRange: "all-time" | "monthly" | "weekly";
  }>({ timeRange: "all-time" });

  useEffect(() => {
    const fetchBestsellers = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/products`);

        if (!res.ok) {
          throw new Error("Gagal memuat produk terlaris.");
        }
        const data = await res.json();
        const productData = Array.isArray(data) ? data : data.data || [];
        const shuffledData = productData.sort(() => 0.5 - Math.random());

        setProducts(shuffledData);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    };

    fetchBestsellers();
  }, [filter]);

  return (
    <div className="bg-gray-50 min-h-screen mt-20 pt-10 pb-12">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-8 sm:mb-10">
          <FiAward className="mx-auto h-12 w-12 text-yellow-500 mb-2" />
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
            Produk Terlaris
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-md text-gray-600">
            Jelajahi item-item favorit yang paling banyak diburu di Bekasin.
          </p>
        </header>

        <div className="flex justify-end items-center mb-6">
          <div className="flex items-center space-x-2 text-sm">
            <FiFilter className="text-gray-500" />
            <label
              htmlFor="time-range-filter"
              className="font-medium text-gray-700"
            >
              Tampilkan:
            </label>
            <select
              id="time-range-filter"
              value={filter.timeRange}
              onChange={(e) =>
                setFilter({
                  ...filter,
                  timeRange: e.target.value as
                    | "all-time"
                    | "monthly"
                    | "weekly",
                })
              }
              className="pl-2 pr-8 py-1.5 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
            >
              <option value="all-time">Semua Waktu</option>
              <option value="monthly">Bulan Ini</option>
              <option value="weekly">Minggu Ini</option>
            </select>
          </div>
        </div>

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
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <FiInbox className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              Belum Ada Produk Terlaris
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Data produk terlaris belum tersedia. Coba cek kembali nanti.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
