"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { FiHeart, FiShare2 } from "react-icons/fi";
import { useSession } from "next-auth/react";
import { showToast } from "@/app/components/CustomToast";
import { Pagination } from "@/app/components/ui/Pagination";
import { useCartStore } from "@/app/store/cartStore";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";
import type {
  ProductCatalogItem as ProductFromAPI,
  WishlistItem,
} from "@/types/product";

const SkeletonCard = () => (
  <div className="bg-white rounded-lg shadow overflow-hidden h-80">
    <div className="w-full h-40 aspect-square bg-gray-200 animate-pulse" />
    <div className="p-3">
      <div className="h-3 bg-gray-200 animate-pulse rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-200 animate-pulse rounded w-1/2 mb-2" />
      <div className="h-4 bg-gray-200 animate-pulse rounded w-2/3 mt-3" />
      <div className="h-8 bg-gray-200 animate-pulse rounded w-full mt-3" />
    </div>
  </div>
);

interface HomeProductCardProps {
  product: ProductFromAPI;
  priority: boolean;
  inWishlist: boolean;
  isWishlistLoading: boolean;
  onCardClick: (slug: string, e: React.MouseEvent<HTMLDivElement>) => void;
  onToggleWishlist: (e: React.MouseEvent<HTMLButtonElement>, product: ProductFromAPI) => void;
  onShare: (e: React.MouseEvent<HTMLButtonElement>, product: ProductFromAPI) => void;
  onAddToCart: (e: React.MouseEvent<HTMLButtonElement>, product: ProductFromAPI) => void;
}

const HomeProductCard = ({
  product,
  priority,
  inWishlist,
  isWishlistLoading,
  onCardClick,
  onToggleWishlist,
  onShare,
  onAddToCart,
}: HomeProductCardProps) => (
  <div className="relative">
    {product.condition && (
      <div className="absolute top-28 -left-2 flex items-center z-49 pointer-events-none">
        <Image
          src={`/images/pita-${product.condition.toLowerCase().replace("_", "-")}.svg`}
          alt="info"
          width={105}
          height={45}
          className="relative"
        />
        <span className="absolute inset-0 flex items-center justify-center text-white text-[12px] mt-1 font-medium">
          {product.condition.replace("_", " ")}
        </span>
      </div>
    )}

    <div className="bg-white rounded-lg hover:shadow-lg transition-all duration-300 flex flex-col h-80 overflow-hidden border border-gray-50">
      <div
        onClick={(e) => onCardClick(product.slug, e)}
        className="flex flex-col h-full cursor-pointer group relative"
      >
        <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => onToggleWishlist(e, product)}
            disabled={isWishlistLoading}
            className={`product-action-button p-1.5 bg-white rounded-full shadow-sm transition-colors ${
              inWishlist
                ? "bg-red-50 text-red-500 hover:bg-red-100"
                : "hover:bg-red-50 text-gray-500 hover:text-red-500"
            } ${isWishlistLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            title={inWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
          >
            <FiHeart size={14} fill={inWishlist ? "currentColor" : "none"} />
          </button>
          <button
            onClick={(e) => onShare(e, product)}
            className="product-action-button p-1.5 bg-white rounded-full shadow-sm hover:bg-blue-50 text-gray-500 hover:text-blue-500 transition-colors"
            title="Bagikan"
          >
            <FiShare2 size={14} />
          </button>
        </div>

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
            <span className="text-xs text-teal-600 mb-1">{product.category}</span>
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
          {product.sellerInfo && (
            <p
              className="text-xs text-gray-500 mb-1 overflow-hidden whitespace-nowrap text-ellipsis"
              title={product.sellerInfo.name || "Toko Terpercaya"}
            >
              {product.sellerInfo.name || "Toko Terpercaya"}
            </p>
          )}
          <p className="text-sm font-bold text-red-600 mt-2 mb-0.5">
            Rp {product.price.toLocaleString("id-ID")}
          </p>
        </div>

        <button
          onClick={(e) => onAddToCart(e, product)}
          className="product-action-button bg-gradient-to-r from-[#129990] to-[#096B68] hover:from-[#00778b] hover:to-[#009b96] text-white text-xs font-medium py-1.5 px-2 mx-2.5 mb-2.5 rounded-md flex items-center justify-center transition-colors gap-1"
        >
          Tambah Keranjang
        </button>
      </div>
    </div>
  </div>
);

const ProductGrid = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getPublic = useProfileCacheStore((s) => s.getPublic);
  const setPublic = useProfileCacheStore((s) => s.setPublic);
  const getEntry = useProfileCacheStore((s) => s.getEntry);
  const setEntry = useProfileCacheStore((s) => s.setEntry);
  const addToCart = useCartStore((s) => s.addToCart);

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

  const handleProductClick = (slug: string, e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button.product-action-button")) return;
    router.push(`/products/${slug}`);
  };

  const handleAddToCart = (
    e: React.MouseEvent<HTMLButtonElement>,
    product: ProductFromAPI
  ) => {
    e.stopPropagation();
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images?.[0]?.url || null,
      slug: product.slug,
      storeId: product.storeId || product.id,
      storeName: product.storeName || product.sellerInfo?.name || "Toko Tidak Diketahui",
      storeImage: product.storeImage,
    });
    showToast(`${product.title} ditambahkan ke keranjang!`, "success", 3000);
  };

  const handleWishlist = async (
    e: React.MouseEvent<HTMLButtonElement>,
    product: ProductFromAPI
  ) => {
    e.stopPropagation();
    if (!session?.user) {
      showToast("Silakan login terlebih dahulu untuk menggunakan wishlist", "error", 3000);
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
    <div className="w-310 h-[115vh] sm:h-[105vh] mx-auto px-2 py-3">
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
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
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pb-6 sm:h-75">
            {currentProducts.map((product, index) => (
              <HomeProductCard
                key={product.id || `product-${index}`}
                product={product}
                priority={index < 4}
                inWishlist={isInWishlist(product.id)}
                isWishlistLoading={wishlistLoading.includes(product.id)}
                onCardClick={handleProductClick}
                onToggleWishlist={handleWishlist}
                onShare={handleShare}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>

          <div className="sm:mt-100 mt-5">
            {products.length > productsPerPage && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </div>

          <div className="text-center text-xs text-gray-500 mt-2 mb-4">
            Menampilkan {indexOfFirstProduct + 1}-
            {Math.min(indexOfLastProduct, products.length)} dari {products.length} produk
          </div>
        </>
      )}
    </div>
  );
};

export default ProductGrid;
