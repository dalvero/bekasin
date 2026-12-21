// app/products/[slug]/page.tsx
"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { FiChevronRight, FiMapPin, FiTruck } from "react-icons/fi";
import { toast } from "react-hot-toast";

import type { ProductData } from "@/types";
import type { ProductCatalogItem } from "@/types/product";
import { estimateDelivery } from "@/lib/orders";
import {
  LOCATION_CHANGED_EVENT,
  SelectedLocationPref,
  readSelectedLocation,
} from "@/lib/locationPreference";

// Impor Komponen
import ProductImageGallery from "@/app/products/[slug]/components/ProductImageGallery";
import StoreInfoCard from "@/app/products/[slug]/components/StoreInfoCard";
import ProductPrimaryInfo from "@/app/products/[slug]/components/ProductPrimaryInfo";
import ProductPurchaseCard from "@/app/products/[slug]/components/ProductPurchaseCard";
import ProductDetailTabs from "@/app/products/[slug]/components/ProductDetailTab";
import ProductReviewsSection from "@/app/products/[slug]/components/ProductReviewsSection";
import { useCartStore } from "@/app/store/cartStore";

type StickySectionId = "section-detail" | "section-ulasan" | "section-rekomendasi";

const SECTION_TABS: { id: StickySectionId; label: string }[] = [
  { id: "section-detail", label: "Detail Produk" },
  { id: "section-ulasan", label: "Ulasan" },
  { id: "section-rekomendasi", label: "Rekomendasi" },
];

const SkeletonDetail = () => (
  <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-12 animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-64 mb-4" />
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5">
          <div className="aspect-square bg-gray-200 rounded-xl" />
          <div className="flex gap-2 mt-3">
            {Array.from({ length: 4 }, (_, idx) => (
              <div key={idx} className="w-16 h-16 bg-gray-200 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="md:col-span-7 space-y-4">
          <div className="h-6 bg-gray-200 rounded w-4/5" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-48 bg-gray-100 rounded-xl mt-4" />
        </div>
      </div>
      <div className="lg:col-span-3">
        <div className="rounded-xl bg-gray-100 h-80" />
      </div>
    </div>
  </div>
);

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { data: session } = useSession();
  const addToCart = useCartStore((state) => state.addToCart);

  const [product, setProduct] = useState<ProductData | null>(null);
  const [recommendations, setRecommendations] = useState<ProductCatalogItem[]>([]);
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocationPref | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, { id: string; name: string; additionalPrice: number }>
  >({});

  // State untuk sticky sub-navbar & scroll-spy
  const [navHeight, setNavHeight] = useState(92);
  const [showSubNav, setShowSubNav] = useState(false);
  const [activeSection, setActiveSection] = useState<StickySectionId>("section-detail");
  const titleSentinelRef = useRef<HTMLDivElement | null>(null);

  // Ukur tinggi header navbar utama secara dinamis
  useEffect(() => {
    const updateNavHeight = () => {
      const header = document.querySelector("header");
      if (header) {
        setNavHeight(Math.round(header.getBoundingClientRect().height));
      }
    };
    updateNavHeight();
    window.addEventListener("resize", updateNavHeight);
    return () => window.removeEventListener("resize", updateNavHeight);
  }, []);

  // Fetch data detail produk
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

  // Fetch rekomendasi produk lainnya
  useEffect(() => {
    if (!product?.id) return;
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/products", { signal: controller.signal });
        if (!res.ok) return;
        const raw = await res.json();
        const all: ProductCatalogItem[] = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.data)
            ? raw.data
            : [];
        const others = all.filter((item) => item.id !== product.id);
        // Prioritaskan produk dengan kategori sama
        const sameCategory = others.filter((item) => item.category === product.category);
        const rest = others.filter((item) => item.category !== product.category);
        setRecommendations([...sameCategory, ...rest].slice(0, 12));
      } catch {
        // Abaikan jika request dibatalkan
      }
    })();
    return () => controller.abort();
  }, [product?.id, product?.category]);

  // Tampilkan sub-navbar saat judul produk mulai terlewati scroll + update active tab
  useEffect(() => {
    if (!product) return;

    const handleScroll = () => {
      if (titleSentinelRef.current) {
        const rect = titleSentinelRef.current.getBoundingClientRect();
        // Muncul segera begitu judul produk mulai terscroll ke bawah Navbar
        setShowSubNav(rect.top < navHeight);
      }

      const offset = navHeight + 90;
      const ulasanEl = document.getElementById("section-ulasan");
      const rekomEl = document.getElementById("section-rekomendasi");

      if (rekomEl && rekomEl.getBoundingClientRect().top <= offset) {
        setActiveSection("section-rekomendasi");
      } else if (ulasanEl && ulasanEl.getBoundingClientRect().top <= offset) {
        setActiveSection("section-ulasan");
      } else {
        setActiveSection("section-detail");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [product, navHeight]);

  const scrollToSection = (sectionId: StickySectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - (navHeight + 60);
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  };

  const handleVariantSelect = (
    variantGroupName: string,
    option: { id: string; name: string; additionalPrice: number }
  ) => {
    setSelectedVariants((prev) => ({ ...prev, [variantGroupName]: option }));
  };

  const handleQuantityChange = (newQuantity: number) => setQuantity(newQuantity);

  useEffect(() => {
    const userId = session?.user?.id;
    setSelectedLocation(readSelectedLocation(userId));

    const onLocationChanged = (e: Event) => {
      const detail = (e as CustomEvent<SelectedLocationPref | null>).detail;
      setSelectedLocation(detail ?? readSelectedLocation(userId));
    };
    window.addEventListener(LOCATION_CHANGED_EVENT, onLocationChanged);
    return () => {
      window.removeEventListener(LOCATION_CHANGED_EVENT, onLocationChanged);
    };
  }, [session?.user?.id]);

  const deliveryEstimate = useMemo(() => {
    if (!product) return null;
    const buyerAddress = selectedLocation
      ? [
          selectedLocation.city,
          selectedLocation.province,
          selectedLocation.label,
        ]
          .filter(Boolean)
          .join(", ")
      : "";
    return estimateDelivery({
      sellerCity: product.locationCity || product.store?.locationCity,
      sellerProvince: product.locationProvince,
      buyerAddress,
    });
  }, [product, selectedLocation]);

  const handleAddToCart = () => {
    if (!product) return;
    if (session?.user?.id && product.store?.id === session.user.id) {
      toast.error("Anda tidak dapat menambahkan produk milik toko Anda sendiri.");
      return;
    }
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images?.[0]?.url || null,
      slug: product.slug,
      quantity,
      maxStock: product.stock,
      storeId: product.store?.id,
      storeName: product.store?.name,
      storeImage: product.store?.logoUrl,
      sellerCity: product.locationCity || product.store?.locationCity || undefined,
      sellerProvince: product.locationProvince || undefined,
    });
    toast.success("Produk berhasil ditambahkan ke keranjang!");
  };

  if (loading) return <SkeletonDetail />;
  if (error)
    return (
      <div className="text-center py-12 text-red-600 bg-red-50 p-6 rounded-lg shadow-sm max-w-md mx-auto mt-8">
        <h2 className="text-2xl font-semibold mb-2">Oops!</h2>
        <p>{error}</p>
      </div>
    );
  if (!product)
    return (
      <div className="text-center py-12 mt-8">
        <h1 className="text-xl">Produk tidak ditemukan.</h1>
      </div>
    );

  const stickyTopOffset = showSubNav ? navHeight + 56 : navHeight + 16;

  return (
    <div className="bg-white min-h-screen w-full">
      {/* Sub-Navbar Sticky (muncul saat konten mulai di-scroll) */}
      <div
        style={{ top: `${navHeight}px` }}
        className={`fixed left-0 right-0 z-40 bg-white/95 backdrop-blur-xs shadow-[0_2px_10px_rgba(0,0,0,0.06)] transition-all duration-200 ${
          showSubNav
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-11 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-center md:justify-between gap-4">
          <p className="hidden md:block text-xs sm:text-sm font-semibold text-gray-800 truncate max-w-[260px] justify-self-start">
            {product.title}
          </p>
          <nav
            aria-label="Navigasi Detail Produk"
            className="flex items-center justify-center gap-6 sm:gap-8 h-full md:justify-self-center"
          >
            {SECTION_TABS.map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => scrollToSection(tab.id)}
                  className={`cursor-pointer h-full inline-flex items-center px-1 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap focus:outline-none ${
                    isActive
                      ? "border-teal-600 text-teal-600"
                      : "border-transparent text-gray-500 hover:text-teal-600"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
          <div className="hidden md:block" />
        </div>
      </div>

      {/* Kontainer Utama */}
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] mb-4 text-gray-500"
        >
          <Link
            href="/"
            className="text-teal-600 hover:text-teal-700 hover:underline font-medium transition-colors"
          >
            Home
          </Link>
          {product.category && (
            <>
              <FiChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <Link
                href={`/search?category=${encodeURIComponent(product.category)}`}
                className="text-teal-600 hover:text-teal-700 hover:underline font-medium transition-colors"
              >
                {product.category}
              </Link>
            </>
          )}
          {product.subcategory && (
            <>
              <FiChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <Link
                href={`/search?category=${encodeURIComponent(product.category || "")}&q=${encodeURIComponent(product.subcategory)}`}
                className="text-teal-600 hover:text-teal-700 hover:underline font-medium transition-colors"
              >
                {product.subcategory}
              </Link>
            </>
          )}
          <FiChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="text-gray-800 inline-block align-bottom truncate max-w-[150px] sm:max-w-[180px] hover:max-w-[800px] transition-[max-width] duration-300 ease-out cursor-default">
            {product.title}
          </span>
        </nav>

        {/* Grid 2-Tier Sticky: Kiri+Tengah (9 col) & Kartu Harga Kanan Sticky (3 col) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* AREA KIRI & TENGAH */}
          <div className="lg:col-span-9 min-w-0 space-y-10">
            {/* SECTION 1: Detail Produk (Galeri Sticky Kiri + Detail Scrollable Tengah) */}
            <section
              id="section-detail"
              className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              {/* Kolom Kiri: Galeri Gambar (Sticky selama berada di section-detail) */}
              <div
                className="md:col-span-5 md:sticky transition-[top] duration-200"
                style={{ top: `${stickyTopOffset}px` }}
              >
                <ProductImageGallery
                  images={product.images}
                  productName={product.title}
                  selectedImage={selectedImage}
                  onSelectImage={setSelectedImage}
                />
              </div>

              {/* Kolom Tengah: Info Utama + Tab Detail + Info Toko */}
              <div className="md:col-span-7 min-w-0 space-y-4">
                <div ref={titleSentinelRef}>
                  <ProductPrimaryInfo
                    product={product}
                    selectedVariants={selectedVariants}
                    onVariantSelect={handleVariantSelect}
                  />
                </div>

                <ProductDetailTabs product={product} />

                {/* Kartu Toko & Follow (selalu tampil di bawah tab Detail/Spesifikasi) */}
                <div className="pt-2 border-t border-gray-100">
                  <StoreInfoCard
                    store={{
                      ...product.store,
                      locationCity: product.locationCity,
                    }}
                  />
                </div>

                {/* Ringkasan Pengiriman */}
                <div className="pt-3 border-t border-gray-100 space-y-2 text-[13px]">
                  <h3 className="text-sm font-bold text-gray-900">Pengiriman</h3>
                  <div className="flex items-center gap-2 text-gray-700">
                    <FiMapPin className="w-4 h-4 text-gray-500 shrink-0" />
                    <span>
                      Dikirim dari{" "}
                      <strong className="font-semibold text-gray-900">
                        {product.locationCity ||
                          product.store?.locationCity ||
                          "Kota Malang"}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-gray-600">
                    <FiTruck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-gray-800 font-medium">
                        {deliveryEstimate
                          ? `${deliveryEstimate.estimatedRange} (${deliveryEstimate.label})`
                          : "Estimasi pengiriman tersedia saat checkout"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {selectedLocation
                          ? `Tujuan: ${selectedLocation.label}`
                          : product.meetupAvailable
                            ? "Antar Langsung / COD · Pilih lokasi di navbar untuk estimasi lebih akurat"
                            : "Pilih lokasi di navbar untuk estimasi lebih akurat"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2: Ulasan Pembeli (lebar penuh di bawah Galeri+Detail, kartu harga kanan tetap sticky) */}
            <section
              id="section-ulasan"
              className="pt-6 border-t border-gray-100"
            >
              <ProductReviewsSection
                averageRating={product.rating}
                reviewCount={product.reviewCount}
                reviewsData={product.reviewsData}
                productId={product.id}
              />
            </section>
          </div>

          {/* KOLOM KANAN: Kartu Harga & Pembelian (Sticky dari Detail sampai Ulasan, berhenti sebelum Rekomendasi) */}
          <div
            className="lg:col-span-3 lg:sticky transition-[top] duration-200"
            style={{ top: `${stickyTopOffset}px` }}
          >
            <ProductPurchaseCard
              product={product}
              selectedVariants={selectedVariants}
              quantity={quantity}
              onQuantityChange={handleQuantityChange}
              onAddToCart={handleAddToCart}
              deliveryEstimate={deliveryEstimate}
            />
          </div>
        </div>

        {/* SECTION 3: Rekomendasi Produk (Full-width 6 kolom tanpa kartu harga di kanan) */}
        <section
          id="section-rekomendasi"
          className="mt-10 pt-8 border-t border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              Rekomendasi Produk Lainnya
            </h2>
            <Link
              href={
                product.category
                  ? `/search?category=${encodeURIComponent(product.category)}`
                  : "/search"
              }
              className="text-xs sm:text-sm font-semibold text-teal-600 hover:text-teal-700 hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          {recommendations.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5">
              {recommendations.map((item) => {
                const loc =
                  item.locationCity || item.locationProvince || "Malang";
                const badgeColor: Record<string, string> = {
                  NEW_SEALED: "bg-emerald-500 text-white",
                  LIKE_NEW: "bg-sky-500 text-white",
                  VERY_GOOD: "bg-purple-500 text-white",
                  GOOD: "bg-amber-500 text-white",
                  FAIR: "bg-gray-500 text-white",
                };
                const condClass =
                  (item.condition && badgeColor[item.condition]) ||
                  "bg-teal-600 text-white";

                return (
                  <div key={item.id} className="relative h-full">
                    {item.condition && (
                      <span
                        className={`absolute top-2 -left-1 z-10 pointer-events-none px-2 py-0.5 text-[9px] font-semibold tracking-wide uppercase rounded-r-full rounded-tl-md shadow-xs ${condClass}`}
                      >
                        {item.condition.replace(/_/g, " ")}
                      </span>
                    )}
                    <Link
                      href={`/products/${item.slug || item.id}`}
                      className="group bg-white rounded-lg shadow-[0_2px_8px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full border border-gray-100"
                    >
                      <div className="relative aspect-square bg-gray-50 overflow-hidden">
                        <Image
                          src={
                            item.images?.[0]?.url ||
                            "/images/placeholder-product.svg"
                          }
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 16vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-2.5 flex flex-col flex-1">
                        <h3 className="text-xs font-medium text-gray-800 group-hover:text-teal-600 line-clamp-2 min-h-[32px]">
                          {item.title}
                        </h3>
                        <p className="text-sm font-bold text-red-600 mt-1">
                          Rp {item.price.toLocaleString("id-ID")}
                        </p>
                        {item.sellerInfo?.name && (
                          <p className="text-[11px] text-gray-500 truncate mt-1">
                            {item.sellerInfo.name}
                          </p>
                        )}
                        <div className="mt-auto pt-1 flex items-center gap-1 text-[11px] text-gray-500">
                          <FiMapPin className="w-3 h-3 text-teal-600 shrink-0" />
                          <span className="truncate">{loc}</span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-gray-500">
              Belum ada rekomendasi produk lainnya.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
