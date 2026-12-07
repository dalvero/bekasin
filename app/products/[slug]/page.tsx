/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/products/[slug]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-hot-toast";

import type { ProductData } from "@/types";

// Impor Komponen
import ProductImageGallery from "@/app/products/[slug]/components/ProductImageGallery";
import StoreInfoCard from "@/app/products/[slug]/components/StoreInfoCard";
import ProductPrimaryInfo from "@/app/products/[slug]/components/ProductPrimaryInfo";
import ProductPurchaseCard from "@/app/products/[slug]/components/ProductPurchaseCard";
import ProductDetailTabs from "@/app/products/[slug]/components/ProductDetailTab";
import { useCartStore } from "@/app/store/cartStore";

// --- Skeleton Loading untuk UI yang lebih baik ---
const SkeletonDetail = () => {
  return (
    // Menggunakan padding dan max-width standar untuk responsivitas
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-20 sm:pt-24 animate-pulse">
      {/* Grid utama: 1 kolom di mobile, 3 di desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Kolom Kiri: Galeri Gambar */}
        <div className="lg:col-span-1">
          <div className="aspect-square bg-gray-300 rounded-lg"></div>
          <div className="flex gap-2 mt-3">
            {Array(4)
              .fill(0)
              .map((_, idx) => (
                <div
                  key={idx}
                  className="w-16 h-16 bg-gray-300 rounded-md"
                ></div>
              ))}
          </div>
        </div>

        {/* Kolom Kanan: Info & Kartu Pembelian */}
        <div className="lg:col-span-2 grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Info Utama Produk */}
          <div className="xl:col-span-2 space-y-6 p-4 bg-gray-200 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-gray-300 rounded w-3/5"></div>
                <div className="h-4 bg-gray-300 rounded w-2/5"></div>
              </div>
            </div>
            <div className="h-8 bg-gray-300 rounded w-4/5"></div>
            <div className="h-6 bg-gray-300 rounded w-1/3"></div>
            <div className="h-10 bg-gray-300 rounded w-1/2"></div>
          </div>

          {/* Kartu Pembelian */}
          <div className="xl:col-span-1">
            <div className="border p-6 rounded-xl bg-gray-200 h-80"></div>
          </div>
        </div>
      </div>
      {/* Detail Tabs */}
      <div className="mt-10 bg-gray-200 p-6 rounded-lg h-64"></div>
    </div>
  );
};

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const addToCart = useCartStore((state) => state.addToCart);

  const [product, setProduct] = useState<ProductData | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, { id: string; name: string; additionalPrice: number }>
  >({});
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    async function fetchProductData() {
      if (!slug) {
        setError("Product ID tidak valid.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/products/${slug}`);
        if (!res.ok) {
          if (res.status === 404) throw new Error("Produk tidak ditemukan.");
          const errorData = await res.json();
          throw new Error(errorData.error || "Gagal memuat data produk.");
        }
        const data: ProductData = await res.json();
        setProduct(data);
        setSelectedImage(
          data.images?.[0]?.url || "/images/placeholder-product.svg"
        );

        if (data.variants && data.variants.length > 0) {
          const initialVariants: Record<
            string,
            { id: string; name: string; additionalPrice: number }
          > = {};
          data.variants.forEach((variantGroup) => {
            if (variantGroup?.options?.length > 0) {
              initialVariants[variantGroup.name] = variantGroup.options[0];
            }
          });
          setSelectedVariants(initialVariants);
        }
      } catch (err: any) {
        console.error("Error fetching product detail (client):", err);
        setError(err.message || "Terjadi kesalahan.");
      } finally {
        setLoading(false);
      }
    }
    fetchProductData();
  }, [slug]);

  // --- Handlers ---
  const handleVariantSelect = (
    variantGroupName: string,
    option: { id: string; name: string; additionalPrice: number }
  ) => {
    setSelectedVariants((prev) => ({ ...prev, [variantGroupName]: option }));
  };
  const handleQuantityChange = (newQuantity: number) =>
    setQuantity(newQuantity);
  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images?.[0]?.url || null,
      slug: product.slug,
      quantity: quantity,
      storeId: product.store?.id,
      storeName: product.store?.name,
      storeImage: product.store?.logoUrl,
    });
    toast.success("Produk berhasil ditambahkan ke keranjang!");
  };

  // --- Render Logic ---
  if (loading) return <SkeletonDetail />;
  if (error)
    return (
      <div className="text-center py-20 text-red-600 bg-red-50 p-6 rounded-lg shadow-md max-w-md mx-auto mt-20">
        <h2 className="text-2xl font-semibold mb-2">Oops!</h2>
        <p>{error}</p>
      </div>
    );
  if (!product)
    return (
      <div className="text-center py-20 mt-20">
        <h1 className="text-xl">Produk tidak ditemukan.</h1>
      </div>
    );

  return (
    <div className="bg-white min-h-screen">
      {/* Kontainer utama dengan padding dan lebar maksimum yang responsif */}
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-12">
        {/* 
          GRID UTAMA
          - Mobile (default): 1 kolom, semua elemen menumpuk ke bawah.
          - Desktop (lg): 3 kolom untuk layout yang lebih luas.
        */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Kolom 1: Galeri Gambar (menjadi 1 kolom penuh di mobile) */}
          <ProductImageGallery
            images={product.images}
            productName={product.title}
            selectedImage={selectedImage}
            onSelectImage={setSelectedImage}
            className="lg:col-span-1" // Hanya butuh definisi kolom untuk 'lg'
          />

          {/* Kolom 2 & 3: Info & Pembelian */}
          <div className="lg:col-span-2">
            {/* 
              GRID INTERNAL
              - Mobile (default) & Tablet (lg): 1 kolom, kartu pembelian di bawah info produk.
              - Desktop besar (xl): 3 kolom, memisahkan kartu pembelian ke samping.
            */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Info Utama Produk & Toko */}
              <div className="xl:col-span-2 space-y-5 bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                <StoreInfoCard
                  store={{
                    ...product.store,
                    locationCity: product.locationCity,
                  }}
                />
                <ProductPrimaryInfo
                  product={product}
                  selectedVariants={selectedVariants}
                  onVariantSelect={handleVariantSelect}
                />
              </div>

              {/* Kartu Aksi Pembelian */}
              <ProductPurchaseCard
                product={product}
                selectedVariants={selectedVariants}
                quantity={quantity}
                onQuantityChange={handleQuantityChange}
                onAddToCart={handleAddToCart}
                isWishlisted={isWishlisted}
                className="xl:col-span-1"
              />
            </div>
          </div>
        </div>

        {/* Tab Detail Produk (di luar grid utama, selalu di bawah) */}
        <div className="mt-8 sm:mt-12">
          <ProductDetailTabs product={product} />
        </div>
      </div>
    </div>
  );
}
