"use client";

import { useState, useEffect } from "react";
import { FiClock, FiInbox, FiAlertTriangle } from "react-icons/fi";
import type { ProductCatalogItem } from "@/types/product";
import ProductCard from "@/app/components/products/ProductCard";
import { CustomSelect } from "@/app/components/ui/CustomSelect";

const NEW_ARRIVAL_SORT_OPTIONS = [
  { value: "newest", label: "Paling Baru" },
  { value: "price_asc", label: "Harga Terendah" },
  { value: "price_desc", label: "Harga Tertinggi" },
] as const;

const SkeletonGrid = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
    {Array.from({ length: 12 }, (_, idx) => (
      <div
        key={idx}
        className="bg-white rounded-lg border border-gray-100 overflow-hidden"
      >
        <div className="w-full aspect-square bg-gray-200 animate-pulse" />
        <div className="p-2.5 space-y-2">
          <div className="h-2.5 bg-gray-200 animate-pulse rounded w-1/3" />
          <div className="h-3 bg-gray-200 animate-pulse rounded w-full" />
          <div className="h-3.5 bg-gray-200 animate-pulse rounded w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export default function NewArrivalsPage() {
  const [products, setProducts] = useState<ProductCatalogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<"newest" | "price_asc" | "price_desc">(
    "newest"
  );

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetch(`/api/products?sort=${sort}&limit=24`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat produk terbaru.");
        const json = await res.json();
        setProducts(Array.isArray(json.data) ? json.data : []);
      })
      .catch((err: unknown) => {
        if ((err as Error)?.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [sort]);

  return (
    <div className="bg-gray-50 w-full min-h-screen pt-6 pb-12">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FiClock className="text-teal-600" />
              <span>Produk Terbaru</span>
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Barang bekas dan daur ulang yang baru saja ditambahkan penjual.
            </p>
          </div>
          <CustomSelect
            ariaLabel="Urutkan produk terbaru"
            value={sort}
            options={[...NEW_ARRIVAL_SORT_OPTIONS]}
            onChange={setSort}
          />
        </header>

        {isLoading ? (
          <SkeletonGrid />
        ) : error ? (
          <div className="text-center py-10 text-red-600 bg-red-50 border border-red-100 p-4 rounded-xl text-sm">
            <FiAlertTriangle className="mx-auto h-7 w-7 mb-2" />
            <p className="font-medium">{error}</p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <FiInbox className="mx-auto h-10 w-10 text-gray-300 mb-2" />
            <h3 className="text-base font-medium text-gray-900">
              Belum Ada Produk Baru
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Coba kembali lagi nanti untuk melihat koleksi terbaru kami.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
