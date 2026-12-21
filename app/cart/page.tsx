"use client";

import { ChangeEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCartStore, CartItem } from "@/app/store/cartStore";
import {
  FiTrash2,
  FiPlus,
  FiMinus,
  FiArrowRight,
  FiLoader,
  FiHome,
  FiTruck,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { startNavigationProgress } from "@/app/components/NavigationProgress";
import { estimateDelivery } from "@/lib/orders";
import {
  LOCATION_CHANGED_EVENT,
  SelectedLocationPref,
  readSelectedLocation,
} from "@/lib/locationPreference";

export default function CartPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocationPref | null>(null);
  const items = useCartStore((state) => state.items);
  const selectedItemCount = useCartStore((state) => state.selectedItemCount);
  const selectedTotalPrice = useCartStore((state) => state.selectedTotalPrice);
  const toggleItemSelected = useCartStore((state) => state.toggleItemSelected);
  const selectAllItems = useCartStore((state) => state.selectAllItems);
  const getCheckoutItems = useCartStore((state) => state.getCheckoutItems);

  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const clearCart = useCartStore((state) => state.clearCart);

  const isHydrated = useCartStore((state) => state.isHydrated);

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

  // Kelompokkan item per toko
  const groupedItems = isHydrated
    ? items.reduce(
        (acc, item) => {
          const storeId = item.storeId || "unknown";
          const storeName = item.storeName || "Toko Tidak Diketahui";

          if (!acc[storeId]) {
            acc[storeId] = {
              storeName,
              items: [],
            };
          }
          acc[storeId].items.push(item);
          return acc;
        },
        {} as Record<string, { storeName: string; items: CartItem[] }>
      )
    : {};

  const allItemsSelected =
    isHydrated &&
    items.length > 0 &&
    items.every((item) => item.selectedForCheckout !== false);

  const handleSelectAllChange = (e: ChangeEvent<HTMLInputElement>) => {
    selectAllItems(e.target.checked);
  };

  // Pilih semua item di toko
  const handleSelectStoreItems = (storeId: string, checked: boolean) => {
    const storeItems = groupedItems[storeId]?.items || [];
    storeItems.forEach((item) => {
      if (item.selectedForCheckout !== checked) {
        toggleItemSelected(item.id);
      }
    });
  };

  const isStoreSelected = (storeId: string) => {
    const storeItems = groupedItems[storeId]?.items || [];
    return (
      storeItems.length > 0 &&
      storeItems.every((item) => item.selectedForCheckout !== false)
    );
  };

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    const targetItem = items.find((i) => i.id === productId);
    if (newQuantity < 1) {
      toast(
        (t) => (
          <div className="flex items-center space-x-2">
            <span>Hapus item dari keranjang?</span>
            <button
              className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
              onClick={() => {
                removeFromCart(productId);
                toast.success("Item dihapus dari keranjang.");
                toast.dismiss(t.id);
              }}
            >
              Ya
            </button>
            <button
              className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
              onClick={() => toast.dismiss(t.id)}
            >
              Batal
            </button>
          </div>
        ),
        { duration: 5000 }
      );
    } else if (targetItem?.maxStock && newQuantity > targetItem.maxStock) {
      updateQuantity(productId, targetItem.maxStock);
      toast.error(`Maksimal stok tersedia hanya ${targetItem.maxStock}.`);
    } else {
      updateQuantity(productId, newQuantity);
      toast.success("Kuantitas item diperbarui.");
    }
  };

  const handleRemoveItem = (productId: string, productName: string) => {
    toast(
      (t) => (
        <div className="flex flex-col space-y-2">
          <span>Hapus &quot;{productName}&quot; dari keranjang?</span>
          <div className="flex space-x-2">
            <button
              className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
              onClick={() => {
                removeFromCart(productId);
                toast.success(`"${productName}" dihapus dari keranjang.`);
                toast.dismiss(t.id);
              }}
            >
              Ya, Hapus
            </button>
            <button
              className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
              onClick={() => toast.dismiss(t.id)}
            >
              Batal
            </button>
          </div>
        </div>
      ),
      { duration: 5000 }
    );
  };

  const handleClearCart = () => {
    if (items.length === 0) return;

    toast(
      (t) => (
        <div className="flex flex-col space-y-2">
          <span>Kosongkan semua item di keranjang?</span>
          <div className="flex space-x-2">
            <button
              className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
              onClick={() => {
                clearCart();
                toast.success("Keranjang berhasil dikosongkan.");
                toast.dismiss(t.id);
              }}
            >
              Ya, Kosongkan
            </button>
            <button
              className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
              onClick={() => toast.dismiss(t.id)}
            >
              Batal
            </button>
          </div>
        </div>
      ),
      { duration: 5000 }
    );
  };

  const shippingCost = 0;
  const grandTotal = selectedTotalPrice + shippingCost;

  const selectedCheckoutItems = isHydrated
    ? items.filter((item) => item.selectedForCheckout !== false)
    : [];
  const selectedStoreIds = Array.from(
    new Set(selectedCheckoutItems.map((item) => item.storeId || "unknown"))
  );
  const hasMultipleStoresSelected = selectedStoreIds.length > 1;
  const selectedStoreInfo =
    selectedStoreIds.length === 1
      ? {
          storeId: selectedStoreIds[0],
          storeName:
            selectedCheckoutItems[0].storeName || "Toko Tidak Diketahui",
        }
      : null;

  const handleCheckout = () => {
    const itemsToCheckout = getCheckoutItems();
    if (itemsToCheckout.length === 0) {
      toast.error("Pilih minimal satu item untuk checkout.");
      return;
    }

    const selectedStores = [
      ...new Set(itemsToCheckout.map((item) => item.storeId || "unknown")),
    ];
    if (selectedStores.length > 1) {
      toast.error(
        "Hanya bisa checkout produk dari satu toko dalam satu waktu."
      );
      return;
    }

    try {
      localStorage.setItem("checkoutItems", JSON.stringify(itemsToCheckout));
      startNavigationProgress();
      router.push("/checkout");
    } catch (e) {
      console.error("Error saving checkout items to localStorage:", e);
      toast.error("Gagal melanjutkan ke checkout. Coba lagi.");
    }
  };

  if (!isHydrated) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-16rem)]">
        <FiLoader className="animate-spin text-4xl text-teal-500" />
        <span className="ml-3 text-gray-600">Memuat keranjang...</span>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen w-full pt-5 pb-12">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 flex items-center">
          <span className="truncate">Keranjang Belanja Anda</span>
        </h1>

        {items.length === 0 ? (
          <div className="text-center py-6 sm:py-16 bg-white p-3 sm:p-8 rounded-lg shadow-md">
            {/* Layout Desktop */}
            <div className="hidden sm:flex items-center justify-center gap-6">
              <Image
                src="/images/keranjang.svg"
                alt="Keranjang Kosong"
                width={208}
                height={208}
                className="w-52 h-52 text-gray-300"
              />
              <div className="text-left">
                <h2 className="text-xl font-semibold text-gray-700 mb-2">
                  Keranjang Anda Kosong
                </h2>
                <p className="text-base text-gray-500 mb-6">
                  Sepertinya Anda belum menambahkan barang apapun ke keranjang.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center bg-teal-600 hover:bg-teal-800 text-white font-semibold py-2.5 px-6 rounded-lg shadow-md transition duration-150"
                >
                  Mulai Belanja <FiArrowRight className="ml-2" />
                </Link>
              </div>
            </div>

            {/* Layout Mobile */}
            <div className="sm:hidden flex flex-col items-center">
              <Image
                src="/images/keranjang.svg"
                alt="Keranjang Kosong"
                width={208}
                height={208}
                className="w-38 h-38 text-gray-300 mb-4"
              />
              <div className="text-center mb-6">
                <h2 className="text-[13px] font-semibold text-gray-700 mb-2">
                  Keranjang Anda Kosong
                </h2>
                <p className="text-[12px] text-gray-500">
                  Sepertinya Anda belum menambahkan barang apapun ke keranjang.
                </p>
              </div>
              <Link
                href="/"
                className="w-full flex items-center justify-center bg-teal-600 hover:bg-teal-800 text-white font-semibold py-2.5 px-6 rounded-lg shadow-md transition duration-150"
              >
                Mulai Belanja <FiArrowRight className="ml-2" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-x-8 xl:gap-x-12">
            <section
              aria-labelledby="cart-heading"
              className="lg:col-span-7 xl:col-span-8"
            >
              {/* Tombol Pilih Semua */}
              <div className="flex justify-between items-center py-3 px-4 border-b border-gray-200 bg-white rounded-t-lg">
                <div className="flex items-center">
                  <input
                    id="select-all"
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    checked={allItemsSelected}
                    onChange={handleSelectAllChange}
                  />
                  <label
                    htmlFor="select-all"
                    className="ml-2 text-sm text-gray-700"
                  >
                    Pilih Semua (
                    {
                      items.filter((item) => item.selectedForCheckout !== false)
                        .length
                    }{" "}
                    item)
                  </label>
                </div>
              </div>

              {/* Item dikelompokkan per toko */}
              <div className="bg-white rounded-b-lg shadow-sm">
                {Object.entries(groupedItems).map(([storeId, storeData]) => (
                  <div
                    key={storeId}
                    className="border-b border-gray-100 last:border-b-0"
                  >
                    {/* Header Toko */}
                    <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          checked={isStoreSelected(storeId)}
                          onChange={(e) =>
                            handleSelectStoreItems(storeId, e.target.checked)
                          }
                        />
                        <FiHome className="ml-2 mr-2 h-4 w-4 text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">
                          {storeData.storeName}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {storeData.items.length} produk
                      </span>
                    </div>

                    {/* Item Toko */}
                    <div className="divide-y divide-gray-200">
                      {storeData.items.map((item) => (
                        <div key={item.id} className="p-4 sm:p-6">
                          <div className="flex items-start space-x-3 sm:space-x-4">
                            {/* Checkbox */}
                            <div className="flex-shrink-0 pt-1">
                              <input
                                type="checkbox"
                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                checked={item.selectedForCheckout !== false}
                                onChange={() => toggleItemSelected(item.id)}
                                aria-labelledby={`item-title-${item.id}`}
                              />
                            </div>

                            {/* Gambar Produk */}
                            <div className="flex-shrink-0">
                              <Link href={`/products/${item.slug || item.id}`}>
                                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-md overflow-hidden border border-gray-200 cursor-pointer">
                                  <Image
                                    src={
                                      item.image ||
                                      "/images/placeholder-product.svg"
                                    }
                                    alt={item.title}
                                    fill
                                    className="object-cover hover:opacity-80"
                                    sizes="(max-width: 640px) 4rem, 5rem"
                                  />
                                </div>
                              </Link>
                            </div>

                            {/* Detail Item */}
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start">
                                <div className="flex-1 min-w-0">
                                  <h3
                                    className="text-sm sm:text-base font-medium text-gray-800 line-clamp-2"
                                    id={`item-title-${item.id}`}
                                  >
                                    <Link
                                      href={`/products/${item.slug || item.id}`}
                                      className="hover:text-blue-600"
                                    >
                                      {item.title}
                                    </Link>
                                  </h3>
                                  <p className="mt-1 text-sm sm:text-base font-medium text-gray-900">
                                    Rp {item.price.toLocaleString("id-ID")}
                                  </p>
                                </div>

                                {/* Tombol Hapus */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveItem(item.id, item.title)
                                  }
                                  className="ml-2 p-1 text-gray-400 hover:text-red-500 flex-shrink-0"
                                >
                                  <FiTrash2 className="h-4 w-4 sm:h-5 sm:w-5" />
                                </button>
                              </div>

                              {/* Kontrol Kuantitas */}
                              <div className="mt-3 flex items-center">
                                <div className="flex items-center border border-gray-300 rounded-md">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuantityChange(
                                        item.id,
                                        item.quantity - 1
                                      )
                                    }
                                    className="px-2 py-1 text-gray-600 hover:bg-gray-100 rounded-l-md"
                                  >
                                    <FiMinus size={12} />
                                  </button>
                                  <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => {
                                      const newQty = parseInt(e.target.value);
                                      if (!isNaN(newQty) && newQty > 0)
                                        handleQuantityChange(item.id, newQty);
                                    }}
                                    onBlur={(e) => {
                                      if (
                                        e.target.value === "" ||
                                        parseInt(e.target.value) < 1
                                      )
                                        handleQuantityChange(item.id, 1);
                                    }}
                                    min="1"
                                    max={item.maxStock}
                                    className="w-12 text-center border-none focus:outline-none text-sm py-1"
                                  />
                                  <button
                                    type="button"
                                    disabled={Boolean(
                                      item.maxStock && item.quantity >= item.maxStock
                                    )}
                                    onClick={() =>
                                      handleQuantityChange(
                                        item.id,
                                        item.quantity + 1
                                      )
                                    }
                                    className="px-2 py-1 text-gray-600 hover:bg-gray-100 rounded-r-md disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    <FiPlus size={12} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {items.length > 0 && (
                <div className="mt-4 flex justify-center lg:justify-end">
                  <button
                    onClick={handleClearCart}
                    className="text-sm font-medium text-red-600 hover:text-red-800 hover:underline"
                  >
                    Kosongkan Keranjang
                  </button>
                </div>
              )}
            </section>

            {/* Ringkasan Pesanan */}
            <section
              aria-labelledby="summary-heading"
              className="lg:col-span-5 xl:col-span-4"
            >
              <div className="rounded-lg bg-white shadow-lg p-4 sm:p-6 lg:sticky lg:top-20">
                <h2
                  id="summary-heading"
                  className="text-lg font-semibold text-gray-900 border-b pb-3"
                >
                  Ringkasan Belanja
                </h2>

                {/* Info Toko Terpilih / Peringatan Multi-Toko / Produk Sendiri */}
                {(() => {
                  const hasOwnStoreSelected = Boolean(
                    session?.user?.id &&
                      items.some(
                        (item) =>
                          item.selectedForCheckout !== false &&
                          item.storeId === session.user.id
                      )
                  );
                  if (hasOwnStoreSelected) {
                    return (
                      <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
                        <p className="text-xs font-semibold text-red-800">
                          Produk milik toko Anda terpilih
                        </p>
                        <p className="text-xs text-red-700 mt-0.5">
                          Anda tidak dapat membeli produk milik toko Anda sendiri. Hapus centang atau hapus produk tersebut terlebih dahulu.
                        </p>
                      </div>
                    );
                  }
                  if (hasMultipleStoresSelected) {
                    return (
                      <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <p className="text-xs font-semibold text-amber-800">
                          {selectedStoreIds.length} toko dipilih sekaligus
                        </p>
                        <p className="text-xs text-amber-700 mt-0.5">
                          Checkout hanya bisa dilakukan untuk satu toko dalam satu waktu. Hapus centang toko lain terlebih dahulu.
                        </p>
                      </div>
                    );
                  }
                  if (selectedStoreInfo) {
                    return (
                      <div className="mt-4 p-3 bg-teal-50 rounded-lg border border-teal-100">
                        <div className="flex items-center">
                          <FiHome className="h-4 w-4 text-teal-600 mr-2" />
                          <span className="text-sm font-medium text-teal-800">
                            {selectedStoreInfo.storeName}
                          </span>
                        </div>
                        <p className="text-xs text-teal-600 mt-1">
                          Checkout dari toko ini saja
                        </p>
                      </div>
                    );
                  }
                  return null;
                })()}

                <dl className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <dt className="text-sm text-gray-600">
                      Subtotal ({selectedItemCount} item dipilih)
                    </dt>
                    <dd className="text-sm font-medium text-gray-900">
                      Rp {selectedTotalPrice.toLocaleString("id-ID")}
                    </dd>
                  </div>
                  <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                    <dt className="text-sm text-gray-600">
                      Ongkos Kirim (Estimasi)
                    </dt>
                    <dd className="text-sm font-medium text-gray-900">
                      Rp {shippingCost.toLocaleString("id-ID")}
                    </dd>
                  </div>
                  {!hasMultipleStoresSelected && selectedStoreInfo && (() => {
                    const firstSelected = items.find(
                      (i) => i.selectedForCheckout !== false
                    );
                    const est = estimateDelivery({
                      sellerCity: firstSelected?.sellerCity || "Kota Malang",
                      sellerProvince:
                        firstSelected?.sellerProvince || "Jawa Timur",
                      buyerAddress: selectedLocation
                        ? [
                            selectedLocation.city,
                            selectedLocation.province,
                            selectedLocation.label,
                          ]
                            .filter(Boolean)
                            .join(", ")
                        : "",
                    });
                    return (
                      <div className="flex items-center justify-between text-xs text-teal-700 bg-teal-50/70 border border-teal-100 rounded-lg px-3 py-2">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <FiTruck className="w-3.5 h-3.5 text-teal-600" />
                          {est.estimatedRange}
                        </span>
                        <span className="font-semibold">{est.label}</span>
                      </div>
                    );
                  })()}
                  <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                    <dt className="text-base font-semibold text-gray-900">
                      Total
                    </dt>
                    <dd className="text-base font-bold text-red-600">
                      Rp {grandTotal.toLocaleString("id-ID")}
                    </dd>
                  </div>
                </dl>
                <div className="mt-6 sm:mt-8">
                  <button
                    onClick={handleCheckout}
                    disabled={
                      selectedItemCount === 0 ||
                      hasMultipleStoresSelected ||
                      Boolean(
                        session?.user?.id &&
                          items.some(
                            (item) =>
                              item.selectedForCheckout !== false &&
                              item.storeId === session.user.id
                          )
                      )
                    }
                    className="w-full bg-teal-600 border border-transparent rounded-lg shadow-xs py-3 px-4 text-sm font-semibold text-white hover:bg-teal-700 focus:outline-none flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Lanjut ke Checkout ({selectedItemCount} item)
                    <FiArrowRight className="ml-2 h-5 w-5" />
                  </button>
                </div>
                <div className="mt-4 sm:mt-6 text-center">
                  <Link
                    href="/"
                    className="text-sm font-medium text-teal-600 hover:text-teal-500"
                  >
                    Atau lanjut belanja<span aria-hidden="true"> →</span>
                  </Link>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
