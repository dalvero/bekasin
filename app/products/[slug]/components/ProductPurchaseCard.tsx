// app/products/[slug]/components/ProductPurchaseCard.tsx
"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "react-hot-toast";
import {
  FaShoppingCart,
  FaMinus,
  FaPlus,
  FaComment,
  FaHeart,
  FaShareAlt,
  FaTruck,
} from "react-icons/fa";
import type { ProductData } from "@/types";
import type { DeliveryEstimate } from "@/lib/orders";
import { startNavigationProgress } from "@/app/components/NavigationProgress";

interface ProductPurchaseCardProps {
  product: Pick<
    ProductData,
    | "price"
    | "stock"
    | "variants"
    | "title"
    | "id"
    | "slug"
    | "images"
    | "locationCity"
    | "locationProvince"
  > & {
    // Tipe 'store' diperbarui untuk menerima contactInfo
    store?: {
      id?: string;
      name?: string;
      logoUrl?: string;
      locationCity?: string | null;
      contactInfo?: { phone?: string } | null;
    } | null;
  };
  selectedVariants: Record<
    string,
    { id: string; name: string; additionalPrice: number }
  >;
  quantity: number;
  onQuantityChange: (newQuantity: number) => void;
  onAddToCart: () => void;
  onBuyNow?: () => void;
  onChatSeller?: () => void;
  onToggleWishlist?: () => void;
  isWishlisted?: boolean;
  deliveryEstimate?: DeliveryEstimate | null;
  className?: string;
}

const ProductPurchaseCard = ({
  product,
  selectedVariants,
  quantity,
  onQuantityChange,
  onAddToCart,
  onBuyNow,
  onChatSeller,
  onToggleWishlist,
  isWishlisted: initialWishlisted = false,
  deliveryEstimate,
  className = "",
}: ProductPurchaseCardProps) => {
  const router = useRouter();
  const { data: session } = useSession();
  const isOwnProduct = Boolean(
    session?.user?.id &&
      product.store?.id &&
      session.user.id === product.store.id
  );

  // Local state untuk wishlist status
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);

  // Perbarui local state saat prop berubah
  useEffect(() => {
    setIsWishlisted(initialWishlisted);
  }, [initialWishlisted]);

  const totalPrice = useMemo(() => {
    if (!product) return 0;
    const basePrice = product.price;
    const variantsPrice = Object.values(selectedVariants).reduce(
      (sum, variant) => sum + (variant?.additionalPrice || 0),
      0
    );
    return (basePrice + variantsPrice) * quantity;
  }, [product, selectedVariants, quantity]);

  const handleQuantityInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const val = parseInt(e.target.value);
    if (!isNaN(val)) {
      if (val >= 1 && val <= product.stock) onQuantityChange(val);
      else if (val < 1) onQuantityChange(1);
      else if (val > product.stock) onQuantityChange(product.stock);
    } else if (e.target.value === "") {
      onQuantityChange(1);
    }
  };

  const handleBuyNowClick = () => {
    if (onBuyNow) {
      onBuyNow();
      return;
    }

    if (isOwnProduct) {
      toast.error("Anda tidak dapat membeli produk milik toko Anda sendiri.");
      return;
    }

    if (!session?.user) {
      toast.error("Silakan login terlebih dahulu");
      startNavigationProgress();
      router.push(`/login?callbackUrl=/products/${product.slug}`);
      return;
    }

    const checkoutItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images?.[0]?.url || null,
      slug: product.slug,
      quantity: quantity,
      storeId: product.store?.id,
      storeName: product.store?.name,
      storeImage: product.store?.logoUrl,
      sellerCity: product.locationCity || product.store?.locationCity,
      sellerProvince: product.locationProvince,
      selectedVariants: selectedVariants,
    };

    localStorage.setItem("checkoutItems", JSON.stringify([checkoutItem]));
    startNavigationProgress();
    router.push("/checkout");
    toast.success("Mengarahkan ke halaman checkout...");
  };

  const handleChatSellerClick = () => {
    if (onChatSeller) {
      onChatSeller();
      return;
    }

    const contactInfo = product.store?.contactInfo as { phone?: string } | null;

    if (!contactInfo?.phone) {
      toast.error("Nomor WhatsApp toko tidak tersedia");
      return;
    }

    const whatsappNumber = contactInfo.phone.replace(/^0/, "62");

    const selectedVariantsText =
      Object.keys(selectedVariants).length > 0
        ? Object.entries(selectedVariants)
            .map(([variantName, option]) => `${variantName}: ${option.name}`)
            .join(", ")
        : "Tidak ada varian";

    const message =
      `Halo, saya tertarik dengan produk ini:\n\n` +
      `*${product.title}*\n` +
      `Harga: Rp${product.price.toLocaleString("id-ID")}\n` +
      `Varian: ${selectedVariantsText}\n` +
      `Jumlah: ${quantity} pcs\n` +
      `Total: Rp${totalPrice.toLocaleString("id-ID")}\n\n` +
      `Link produk: ${window.location.href}\n\n` +
      `Apakah produk ini masih tersedia?`;

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
    toast.success(
      `Mengarahkan ke WhatsApp ${product.store?.name ?? "toko"}...`
    );
  };

  // DIPERBAIKI: Handler wishlist dengan manajemen state yang tepat
  const handleToggleWishlistClick = async () => {
    if (onToggleWishlist) {
      onToggleWishlist();
      return;
    }

    if (isOwnProduct) {
      toast.error("Anda tidak dapat membeli produk milik toko Anda sendiri.");
      return;
    }

    if (!session?.user) {
      toast.error("Silakan login untuk menambahkan ke wishlist");
      startNavigationProgress();
      router.push(`/login?callbackUrl=/products/${product.slug}`);
      return;
    }

    try {
      if (isWishlisted) {
        // Hapus dari wishlist
        const response = await fetch(`/api/wishlist?productId=${product.id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Gagal menghapus dari wishlist");
        }

        setIsWishlisted(false); // Perbarui local state
        toast.success("Produk dihapus dari wishlist");
      } else {
        // Tambah ke wishlist
        const response = await fetch("/api/wishlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId: product.id,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Gagal menambahkan ke wishlist");
        }

        setIsWishlisted(true); // Perbarui local state
        toast.success("Produk ditambahkan ke wishlist");
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      toast.error(error instanceof Error ? error.message : "Terjadi kesalahan");
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: product.title,
      text: `Lihat produk ini: ${product.title} - Rp${product.price.toLocaleString("id-ID")}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success("Berhasil dibagikan!");
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          handleCopyLink();
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(
      () => {
        toast.success("Link produk disalin ke clipboard!");
      },
      () => {
        toast.error("Gagal menyalin link");
      }
    );
  };

  return (
    <div
      className={`lg:sticky lg:top-24 self-start bg-white p-4 sm:p-5 md:p-6 rounded-xl shadow-md border border-gray-100 ${className}`}
    >
      <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">
        Atur Jumlah & Pesan
      </h3>

      {/* Tampilan Varian Terpilih */}
      {Object.keys(selectedVariants).length > 0 &&
        product.variants &&
        product.variants.length > 0 && (
          <div className="mb-3 sm:mb-4 p-3 bg-gray-50 rounded-lg text-xs sm:text-sm">
            <p className="font-medium mb-1 sm:mb-2 text-gray-700">
              Varian Dipilih:
            </p>
            <div className="space-y-1">
              {Object.entries(selectedVariants).map(([variantName, option]) => (
                <div
                  key={variantName}
                  className="flex justify-between items-center"
                >
                  <span className="text-gray-600 truncate">{variantName}:</span>
                  <span className="font-medium ml-2 flex-shrink-0 text-teal-700">
                    {option.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* Pemilih Jumlah */}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <label htmlFor="quantity" className="text-sm font-medium text-gray-700">
          Jumlah:
        </label>
        <div className="flex items-center gap-0 border border-gray-200 rounded-lg overflow-hidden">
          <button
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            aria-label="Kurangi jumlah"
            className="cursor-pointer px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:text-gray-300 disabled:cursor-not-allowed active:bg-gray-200 transition-colors"
          >
            <FaMinus size={12} />
          </button>
          <input
            type="number"
            id="quantity"
            value={quantity}
            min="1"
            max={product.stock}
            className="w-14 text-center border-l border-r border-gray-200 focus:ring-0 focus:border-gray-200 text-sm py-2 appearance-none [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            onChange={handleQuantityInputChange}
            onBlur={(e) => {
              const val = parseInt(e.target.value);
              if (isNaN(val) || val < 1) {
                onQuantityChange(1);
              } else if (val > product.stock) {
                onQuantityChange(product.stock);
              }
            }}
          />
          <button
            onClick={() =>
              onQuantityChange(Math.min(product.stock, quantity + 1))
            }
            disabled={quantity >= product.stock}
            aria-label="Tambah jumlah"
            className="cursor-pointer px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:text-gray-300 disabled:cursor-not-allowed active:bg-gray-200 transition-colors"
          >
            <FaPlus size={12} />
          </button>
        </div>
      </div>
      <p className="text-xs text-gray-500 mb-3 sm:mb-4 text-right">
        Stok: <span className="font-medium text-gray-700">{product.stock}</span>
      </p>

      {deliveryEstimate && (
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-teal-50/70 border border-teal-100 px-3 py-2 text-xs text-teal-800">
          <FaTruck className="text-teal-600 flex-shrink-0" size={13} />
          <span>
            {deliveryEstimate.estimatedRange}{" "}
            <span className="text-teal-700/80">({deliveryEstimate.label})</span>
          </span>
        </div>
      )}

      {/* Subtotal */}
      <div className="flex justify-between items-center mb-4 sm:mb-5 pt-3 border-t border-gray-100">
        <span className="text-sm text-gray-600">Subtotal:</span>
        <span className="text-lg sm:text-xl font-bold text-red-600">
          Rp {totalPrice.toLocaleString("id-ID")}
        </span>
      </div>

      {/* Tombol Aksi */}
      {isOwnProduct ? (
        <div className="space-y-2.5">
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs text-amber-800">
            Ini adalah produk milik toko Anda sendiri, sehingga tidak dapat
            dibeli dengan akun ini.
          </div>
          <Link
            href={`/mystore/listings/${product.id}`}
            className="w-full py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors flex items-center justify-center text-sm font-medium"
          >
            Kelola di Dashboard Toko
          </Link>
        </div>
      ) : (
        <div className="space-y-2 sm:space-y-3">
          <button
            onClick={onAddToCart}
            disabled={product.stock === 0}
            className="cursor-pointer w-full py-3 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 active:from-teal-800 active:to-teal-900 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium shadow-sm disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            <FaShoppingCart className="text-sm" />
            {product.stock === 0 ? "Stok Habis" : "Tambah ke Keranjang"}
          </button>
          <button
            onClick={handleBuyNowClick}
            disabled={product.stock === 0}
            className="cursor-pointer w-full py-3 border-2 border-teal-600 text-teal-700 rounded-lg hover:bg-teal-50 active:bg-teal-100 transition-all duration-200 text-sm font-medium disabled:border-gray-400 disabled:text-gray-400 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {product.stock === 0 ? "Tidak Tersedia" : "Beli Sekarang"}
          </button>
        </div>
      )}

      {/* Aksi Sekunder */}
      <div className="flex justify-around items-center mt-4 sm:mt-5 pt-3 border-t border-gray-100 text-xs sm:text-sm text-gray-500">
        <button
          onClick={handleChatSellerClick}
          className="cursor-pointer flex flex-col items-center hover:text-teal-600 p-2 sm:p-3 rounded-lg hover:bg-gray-50 transition-colors min-w-0"
        >
          <FaComment className="mb-1 text-sm" />
          <span className="truncate">Chat</span>
        </button>
        <button
          onClick={handleToggleWishlistClick}
          className={`cursor-pointer flex flex-col items-center p-2 sm:p-3 rounded-lg transition-colors min-w-0 ${
            isWishlisted
              ? "text-red-500 bg-red-50"
              : "text-gray-500 hover:text-red-500 hover:bg-gray-50"
          }`}
        >
          <FaHeart
            className={`mb-1 text-sm transition-colors ${isWishlisted ? "fill-current" : ""}`}
          />
          <span className="truncate text-xs">
            {isWishlisted ? "Tersimpan" : "Wishlist"}
          </span>
        </button>
        <button
          onClick={handleShare}
          className="cursor-pointer flex flex-col items-center hover:text-teal-600 p-2 sm:p-3 rounded-lg hover:bg-gray-50 transition-colors min-w-0"
        >
          <FaShareAlt className="mb-1 text-sm" />
          <span className="truncate">Share</span>
        </button>
      </div>
    </div>
  );
};

export default ProductPurchaseCard;
