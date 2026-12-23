"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiHeart, FiShare2, FiMapPin } from "react-icons/fi";
import { useSession } from "next-auth/react";
import { showToast } from "@/app/components/CustomToast";
import { startNavigationProgress } from "@/app/components/NavigationProgress";
import { Pagination } from "@/app/components/ui/Pagination";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";
import type {
  ProductCatalogItem as ProductFromAPI,
  WishlistItem,
} from "@/types/product";

const CONDITION_BADGE_STYLES: Record<string, string> = {
  NEW_SEALED: "bg-emerald-500 text-white",
  LIKE_NEW: "bg-sky-500 text-white",
  VERY_GOOD: "bg-purple-500 text-white",
  GOOD: "bg-amber-500 text-white",
  FAIR: "bg-gray-500 text-white",
};

const SkeletonCard = () => (
  <div className="bg-white rounded-lg shadow-xs border border-gray-100 overflow-hidden">
    <div className="w-full aspect-square bg-gray-200 animate-pulse" />
    <div className="p-2.5 space-y-2">
      <div className="h-2.5 bg-gray-200 animate-pulse rounded w-1/3" />
      <div className="h-3 bg-gray-200 animate-pulse rounded w-full" />
      <div className="h-3 bg-gray-200 animate-pulse rounded w-2/3" />
      <div className="h-3.5 bg-gray-200 animate-pulse rounded w-1/2 mt-1" />
      <div className="h-2.5 bg-gray-200 animate-pulse rounded w-3/4" />
    </div>
  </div>
);

interface HomeProductCardProps {
  product: ProductFromAPI;
  priority: boolean;
  inWishlist: boolean;
  isWishlistLoading: boolean;
  onToggleWishlist: (e: React.MouseEvent<HTMLButtonElement>, product: ProductFromAPI) => void;
  onShare: (e: React.MouseEvent<HTMLButtonElement>, product: ProductFromAPI) => void;
}

const HomeProductCard = ({
  product,
  priority,
  inWishlist,
  isWishlistLoading,
  onToggleWishlist,
  onShare,
}: HomeProductCardProps) => {
  const conditionStyle =
    (product.condition && CONDITION_BADGE_STYLES[product.condition]) ||
    "bg-teal-600 text-white";
  const shortLocation =
    product.locationCity || product.locationProvince || "Malang";

  return (
    <div className="relative h-full group">
      {product.condition && (
        <span
          className={`absolute top-2 -left-1 z-20 pointer-events-none px-2 py-0.5 text-[9px] font-semibold tracking-wide uppercase rounded-r-full rounded-tl-md shadow-xs ${conditionStyle}`}
        >
          {product.condition.replace(/_/g, " ")}
        </span>
      )}

      <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={(e) => onToggleWishlist(e, product)}
          disabled={isWishlistLoading}
          className={`product-action-button cursor-pointer p-1.5 bg-white/95 rounded-full shadow-xs transition-colors ${
            inWishlist
              ? "bg-red-50 text-red-500 hover:bg-red-100"
              : "hover:bg-red-50 text-gray-500 hover:text-red-500"
          } ${isWishlistLoading ? "opacity-50 cursor-not-allowed" : ""}`}
          title={inWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
        >
          <FiHeart size={13} fill={inWishlist ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={(e) => onShare(e, product)}
          className="product-action-button cursor-pointer p-1.5 bg-white/95 rounded-full shadow-xs hover:bg-blue-50 text-gray-500 hover:text-blue-500 transition-colors"
          title="Bagikan"
        >
          <FiShare2 size={13} />
        </button>
      </div>

      <Link
        href={`/products/${product.slug}`}
        className="bg-white rounded-lg hover:shadow-md transition-all duration-200 flex flex-col h-full overflow-hidden border border-gray-100"
      >
        <div className="relative w-full aspect-square bg-gray-50 overflow-hidden rounded-t-lg">
          <Image
            src={product.images?.[0]?.url || "/images/placeholder-product.svg"}
            alt={product.title}
            layout="fill"
            objectFit="cover"
            className="group-hover:scale-105 transition-transform duration-500"
            priority={priority}
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/images/placeholder-product.svg";
            }}
          />
        </div>

        <div className="p-2.5 flex flex-col flex-grow">
          {product.category && (
            <span className="text-[10px] font-medium text-teal-600 mb-0.5 truncate">
              {product.category}
            </span>
          )}
          <h2
            className="text-xs font-medium text-gray-800 group-hover:text-teal-600 transition-colors mb-1 min-h-[32px] overflow-hidden"
            title={product.title}
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              wordBreak: "break-word",
              lineHeight: "1.3",
            }}
          >
            {product.title}
          </h2>
          <p className="text-sm font-bold text-red-600 mb-1.5">
            Rp {product.price.toLocaleString("id-ID")}
          </p>
          {product.sellerInfo && (
            <p
              className="text-[11px] text-gray-500 truncate"
              title={product.sellerInfo.name || "Toko Terpercaya"}
            >
              {product.sellerInfo.name || "Toko Terpercaya"}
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
};

const ProductGrid = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getPublic = useProfileCacheStore((s) => s.getPublic);
  const setPublic = useProfileCacheStore((s) => s.setPublic);
  const getEntry = useProfileCacheStore((s) => s.getEntry);
  const setEntry = useProfileCacheStore((s) => s.setEntry);

  const cachedProducts = getPublic<ProductFromAPI[]>("home:products");
  const cachedWishlist = getEntry<WishlistItem[]>(userId, "wishlist");

  const [products, setProducts] = useState<ProductFromAPI[]>(cachedProducts?.data ?? []);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>(cachedWishlist ?? []);
  const [wishlistLoading, setWishlistLoading] = useState<string[]>([]);
  const [loading, setLoading] = useState(!cachedProducts);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage, setProductsPerPage] = useState(12);

  useEffect(() => {
    const handleResize = () => setProductsPerPage(window.innerWidth < 640 ? 6 : 12);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const existing = getPublic<ProductFromAPI[]>("home:products");
    if (existing?.isFresh) {
      setProducts(existing.data);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    (async () => {
      if (!existing) setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/products", { signal: controller.signal });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Gagal mengambil data produk");
        }
        const data = await res.json();
        const nextProducts: ProductFromAPI[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        setProducts(nextProducts);
        setPublic("home:products", nextProducts);
      } catch (err: unknown) {
        if ((err as Error)?.name === "AbortError") return;
        console.error("Error fetching products:", err);
        if (!existing) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan saat memuat produk.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [getPublic, setPublic]);

  useEffect(() => {
    if (!userId) return;
    const existing = getEntry<WishlistItem[]>(userId, "wishlist");
    if (existing) {
      setWishlistItems(existing);
      return;
    }

    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          const nextWishlist: WishlistItem[] = data.wishlist || [];
          setWishlistItems(nextWishlist);
          setEntry(userId, "wishlist", nextWishlist);
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        console.error("Error fetching wishlist:", err);
      }
    })();

    return () => controller.abort();
  }, [userId, getEntry, setEntry]);

  const isInWishlist = (productId: string) =>
    wishlistItems.some((item) => item.productId === productId);

  const handleWishlist = async (
    e: React.MouseEvent<HTMLButtonElement>,
    product: ProductFromAPI
  ) => {
    e.stopPropagation();
    if (!session?.user) {
      showToast("Silakan login terlebih dahulu untuk menggunakan wishlist", "error", 3000);
      startNavigationProgress();
      router.push("/login");
      return;
    }
    if (wishlistLoading.includes(product.id)) return;

    setWishlistLoading((prev) => [...prev, product.id]);
    try {
      if (isInWishlist(product.id)) {
        const res = await fetch(`/api/wishlist?productId=${product.id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Gagal menghapus dari wishlist");

        const next = wishlistItems.filter((item) => item.productId !== product.id);
        setWishlistItems(next);
        if (userId) setEntry(userId, "wishlist", next);
        showToast("Produk dihapus dari wishlist!", "success");
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });

        if (res.ok) {
          const newItem: WishlistItem = {
            id: Date.now().toString(),
            productId: product.id,
            productName: product.title,
            productImage: product.images?.[0]?.url || "/img/default.jpg",
            price: product.price,
            stock: 1,
            addedAt: new Date().toLocaleDateString("id-ID"),
          };
          const next = [...wishlistItems, newItem];
          setWishlistItems(next);
          if (userId) setEntry(userId, "wishlist", next);
          showToast("Produk ditambahkan ke wishlist!", "success");
        } else {
          const errorData = await res.json();
          if (errorData.error === "Product already in wishlist") {
            showToast("Produk sudah ada di wishlist!", "error");
          } else {
            throw new Error(errorData.error || "Gagal menambahkan ke wishlist");
          }
        }
      }
    } catch (err) {
      console.error("Error handling wishlist:", err);
      showToast("Terjadi kesalahan saat memproses wishlist", "error");
    } finally {
      setWishlistLoading((prev) => prev.filter((id) => id !== product.id));
    }
  };

  const handleShare = async (
    e: React.MouseEvent<HTMLButtonElement>,
    product: ProductFromAPI
  ) => {
    e.stopPropagation();
    const url = `${window.location.origin}/products/${product.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Cek produk menarik: ${product.title}`,
          url,
        });
      } catch (err) {
        console.error("Error sharing product:", err);
        showToast("Gagal membagikan produk", "error");
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      showToast("Link produk disalin!", "success");
    } catch {
      showToast("Gagal menyalin link", "error");
    }
  };

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(products.length / productsPerPage);

  const handlePageChange = (pageNumber: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setCurrentPage(pageNumber);
  };

  return (
    <div className="w-full mx-auto py-2">
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {Array.from({ length: productsPerPage }, (_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="text-center py-6 px-3 bg-red-50 rounded-lg border border-red-100 mt-3">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="font-semibold text-red-700 mb-1">Oops! Terjadi Kesalahan</p>
          <p className="text-sm text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-full text-sm hover:bg-red-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="text-center py-10 px-3 bg-gray-50 rounded-lg mt-3">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <h3 className="font-medium text-gray-800 mb-1">Belum Ada Produk</h3>
          <p className="text-sm text-gray-500">
            Coba kembali lagi nanti atau jelajahi kategori lain.
          </p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <div className="flex items-center justify-end mb-2">
            <Link
              href="/search"
              className="text-xs font-medium text-teal-600 hover:text-teal-700 hover:underline transition-colors"
            >
              Lihat Semua
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {currentProducts.map((product, index) => (
              <HomeProductCard
                key={product.id || `product-${index}`}
                product={product}
                priority={index < 4}
                inWishlist={isInWishlist(product.id)}
                isWishlistLoading={wishlistLoading.includes(product.id)}
                onToggleWishlist={handleWishlist}
                onShare={handleShare}
              />
            ))}
          </div>

          <div className="mt-4">
            {products.length > productsPerPage && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </div>

          <div className="text-center text-xs text-gray-500 mt-2">
            Menampilkan {indexOfFirstProduct + 1}-
            {Math.min(indexOfLastProduct, products.length)} dari {products.length} produk
          </div>
        </>
      )}
    </div>
  );
};

export default ProductGrid;
