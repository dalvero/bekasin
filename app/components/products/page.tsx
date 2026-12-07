/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import {
  FiShoppingCart,
  FiHeart,
  FiShare2,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import { CustomToast } from "@/app/components/CustomToast";
import { useCartStore } from "@/app/store/cartStore";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";
import { useSession } from "next-auth/react";

interface ProductFromAPI {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: { id: string; url: string }[];
  category?: string;
  condition?: string;
  sellerInfo?: {
    name: string;
  };
  storeId?: string;
  storeName?: string;
  storeImage?: string;
}

interface WishlistItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  stock: number;
  addedAt: string;
}

const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden h-80">
      <div className="w-full h-40 aspect-square bg-gray-200 animate-pulse"></div>
      <div className="p-3">
        <div className="h-3 bg-gray-200 animate-pulse rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gray-200 animate-pulse rounded w-1/2 mb-2"></div>
        <div className="h-4 bg-gray-200 animate-pulse rounded w-2/3 mt-3"></div>
        <div className="h-8 bg-gray-200 animate-pulse rounded w-full mt-3"></div>
      </div>
    </div>
  );
};

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) => {
  const getPageButtons = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);
      if (currentPage <= 2) {
        endPage = 4;
      } else if (currentPage >= totalPages - 1) {
        startPage = totalPages - 3;
      }
      if (startPage > 2) {
        pages.push("...");
      }
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }
      if (endPage < totalPages - 1) {
        pages.push("...");
      }
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="flex items-center justify-center space-x-1 mt-6 mb-8">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`flex items-center justify-center w-8 h-8 rounded-md ${
          currentPage === 1
            ? "text-gray-400 cursor-not-allowed"
            : "text-gray-700 hover:bg-teal-50 hover:text-teal-600"
        }`}
        aria-label="Previous page"
      >
        <FiChevronLeft size={18} />
      </button>
      {getPageButtons().map((page, index) =>
        typeof page === "number" ? (
          <button
            key={index}
            onClick={() => onPageChange(page)}
            className={`w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-colors ${
              currentPage === page
                ? "bg-teal-600 text-white"
                : "text-gray-700 hover:bg-teal-50 hover:text-teal-600"
            }`}
          >
            {page}
          </button>
        ) : (
          <span
            key={index}
            className="w-8 h-8 flex items-center justify-center text-gray-500"
          >
            {page}
          </span>
        )
      )}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`flex items-center justify-center w-8 h-8 rounded-md ${
          currentPage === totalPages
            ? "text-gray-400 cursor-not-allowed"
            : "text-gray-700 hover:bg-teal-50 hover:text-teal-600"
        }`}
        aria-label="Next page"
      >
        <FiChevronRight size={18} />
      </button>
    </div>
  );
};

const Products = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getPublic = useProfileCacheStore((s) => s.getPublic);
  const setPublic = useProfileCacheStore((s) => s.setPublic);
  const getEntry = useProfileCacheStore((s) => s.getEntry);
  const setEntry = useProfileCacheStore((s) => s.setEntry);

  const cachedProducts = getPublic<ProductFromAPI[]>("home:products");
  const cachedWishlist = getEntry<WishlistItem[]>(userId, "wishlist");

  const [products, setProducts] = useState<ProductFromAPI[]>(
    cachedProducts?.data ?? []
  );
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>(
    cachedWishlist ?? []
  );
  const [wishlistLoading, setWishlistLoading] = useState<string[]>([]);
  const [loading, setLoading] = useState(!cachedProducts);
  const [error, setError] = useState<string | null>(null);
  const addToCart = useCartStore((state) => state.addToCart);

  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage, setProductsPerPage] = useState(12);

  useEffect(() => {
    const handleResize = () => {
      setProductsPerPage(window.innerWidth < 640 ? 6 : 12);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch products (skip when cache is fresh)
  useEffect(() => {
    const existing = getPublic<ProductFromAPI[]>("home:products");
    if (existing?.isFresh) {
      setProducts(existing.data);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    async function fetchProducts() {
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
          : data && Array.isArray(data.data)
            ? data.data
            : [];
        setProducts(nextProducts);
        setPublic("home:products", nextProducts);
      } catch (err: unknown) {
        if ((err as Error)?.name === "AbortError") return;
        console.error("Error fetching products:", err);
        if (!existing) {
          setError(
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat memuat produk."
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    fetchProducts();
    return () => controller.abort();
  }, [getPublic, setPublic]);

  // Fetch wishlist when user is authenticated (reuse cache if present)
  useEffect(() => {
    if (!userId) return;
    const existing = getEntry<WishlistItem[]>(userId, "wishlist");
    if (existing) {
      setWishlistItems(existing);
      return;
    }

    const controller = new AbortController();
    async function fetchWishlist() {
      try {
        const res = await fetch("/api/wishlist", { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          const nextWishlist: WishlistItem[] = data.wishlist || [];
          setWishlistItems(nextWishlist);
          setEntry(userId, "wishlist", nextWishlist);
        }
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return;
        console.error("Error fetching wishlist:", error);
      }
    }

    fetchWishlist();
    return () => controller.abort();
  }, [userId, getEntry, setEntry]);

  // Check if product is in wishlist
  const isInWishlist = (productId: string) => {
    return wishlistItems.some((item) => item.productId === productId);
  };

  const handleProductClick = (
    slug: string,
    e?: React.MouseEvent<HTMLDivElement>
  ) => {
    if (
      e &&
      (e.target as HTMLElement).closest("button.product-action-button")
    ) {
      return;
    }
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
      storeName:
        product.storeName || product.sellerInfo?.name || "Toko Tidak Diketahui",
      storeImage: product.storeImage,
    });

    toast.custom(
      (t) => (
        <CustomToast
          t={t}
          message={`${product.title} ditambahkan ke keranjang!`}
          type="success"
        />
      ),
      {
        duration: 3000,
        position: "top-right",
      }
    );
  };

  const handleWishlist = async (
    e: React.MouseEvent<HTMLButtonElement>,
    product: ProductFromAPI
  ) => {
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
    if (wishlistLoading.includes(product.id)) return;

    setWishlistLoading((prev) => [...prev, product.id]);

    try {
      const isCurrentlyInWishlist = isInWishlist(product.id);

      if (isCurrentlyInWishlist) {
        // Remove from wishlist
        const res = await fetch(`/api/wishlist?productId=${product.id}`, {
          method: "DELETE",
        });

        if (res.ok) {
          setWishlistItems((prev) =>
            prev.filter((item) => item.productId !== product.id)
          );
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
          body: JSON.stringify({ productId: product.id }),
        });

        if (res.ok) {
          // Add to local state
          const newWishlistItem: WishlistItem = {
            id: Date.now().toString(), // Temporary ID
            productId: product.id,
            productName: product.title,
            productImage: product.images?.[0]?.url || "/img/default.jpg",
            price: product.price,
            stock: 1, // Default stock
            addedAt: new Date().toLocaleDateString("id-ID"),
          };

          setWishlistItems((prev) => [...prev, newWishlistItem]);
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
      setWishlistLoading((prev) => prev.filter((id) => id !== product.id));
    }
  };

  const handleShare = async (
    e: React.MouseEvent<HTMLButtonElement>,
    product: ProductFromAPI
  ) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Cek produk menarik: ${product.title}`,
          url: `${window.location.origin}/products/${product.slug}`,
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
          `${window.location.origin}/products/${product.slug}`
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

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );
  const totalPages = Math.ceil(products.length / productsPerPage);

  const handlePageChange = (pageNumber: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setCurrentPage(pageNumber);
  };

  return (
    <div className="w-310 h-[115vh] sm:h-[105vh] mx-auto px-2 py-3">
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          {Array(productsPerPage)
            .fill(0)
            .map((_, index) => (
              <SkeletonCard key={index} />
            ))}
        </div>
      )}

      {!loading && error && (
        <div className="text-center py-6 px-3 bg-red-50 rounded-lg border border-red-100 mt-3">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p className="font-semibold text-red-700 mb-1">
            Oops! Terjadi Kesalahan
          </p>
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
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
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
              <div key={product.id || `product-${index}`} className="relative">
                {/* SVG Condition Label - Outside Card */}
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

                {/* Product Card */}
                <div className="bg-white rounded-lg hover:shadow-lg transition-all duration-300 flex flex-col h-80 overflow-hidden border border-gray-50">
                  <div
                    onClick={(e) => handleProductClick(product.slug, e)}
                    className="flex flex-col h-full cursor-pointer group relative"
                  >
                    <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleWishlist(e, product)}
                        disabled={wishlistLoading.includes(product.id)}
                        className={`product-action-button p-1.5 bg-white rounded-full shadow-sm transition-colors ${
                          isInWishlist(product.id)
                            ? "bg-red-50 text-red-500 hover:bg-red-100"
                            : "hover:bg-red-50 text-gray-500 hover:text-red-500"
                        } ${
                          wishlistLoading.includes(product.id)
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                        title={
                          isInWishlist(product.id)
                            ? "Hapus dari Wishlist"
                            : "Tambah ke Wishlist"
                        }
                      >
                        <FiHeart
                          size={14}
                          fill={
                            isInWishlist(product.id) ? "currentColor" : "none"
                          }
                        />
                      </button>
                      <button
                        onClick={(e) => handleShare(e, product)}
                        className="product-action-button p-1.5 bg-white rounded-full shadow-sm hover:bg-blue-50 text-gray-500 hover:text-blue-500 transition-colors"
                        title="Bagikan"
                      >
                        <FiShare2 size={14} />
                      </button>
                    </div>
                    <div className="relative w-full aspect-square bg-gray-50 overflow-hidden rounded-t-lg">
                      <Image
                        src={
                          product.images?.[0]?.url ||
                          "/images/placeholder-product.svg"
                        }
                        alt={product.title}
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
                      {product.category && (
                        <span className="text-xs text-teal-600 mb-1">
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
                      {product.sellerInfo && (
                        <p
                          className="text-xs text-gray-500 mb-1 overflow-hidden whitespace-nowrap"
                          style={{ textOverflow: "ellipsis" }}
                          title={product.sellerInfo?.name || "Toko Terpercaya"}
                        >
                          {product.sellerInfo?.name || "Toko Terpercaya"}
                        </p>
                      )}
                      <p className="text-sm font-bold text-red-600 mt-2 sm:mt-2 mb-0.5">
                        Rp {product.price.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleAddToCart(e, product)}
                      className="product-action-button bg-gradient-to-r from-[#129990] to-[#096B68] hover:from-[#00778b] hover:to-[#009b96] text-white text-xs font-medium py-1.5 px-2 mx-2.5 mb-2.5 rounded-md flex items-center justify-center transition-colors gap-1"
                    >
                      Tambah Keranjang
                    </button>
                  </div>
                </div>
              </div>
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
            {Math.min(indexOfLastProduct, products.length)} dari{" "}
            {products.length} produk
          </div>
        </>
      )}
    </div>
  );
};

export default Products;
