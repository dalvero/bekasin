/* eslint-disable @typescript-eslint/no-unused-vars */
// app/store/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  FaUserPlus,
  FaUserMinus,
  FaMapMarkerAlt,
  FaStore,
  FaStar,
  FaShoppingBag,
  FaShareAlt,
  FaWhatsapp,
  FaFacebook,
  FaTwitter,
} from "react-icons/fa";
import {
  FiPackage,
  FiChevronDown,
  FiChevronUp,
  FiLoader,
} from "react-icons/fi";
import { storeService } from "@/app/services/store.service";
import StoreDisplayProductCard from "./components/ProductCard"; // Import ProductCard yang sudah diperbaiki
import { toast } from "react-hot-toast";
import { Condition } from "@prisma/client";

// Interface untuk produk yang diterima dari API
export interface ProductItem {
  storeId?: string;
  storeName?: string;
  storeImage?: string;
  id: string;
  title: string;
  price: number;
  images: string[] | { url: string }[];
  slug?: string;
  condition?: string;
  category?: string;
  sellerInfo?: {
    name: string;
  };
}

export interface ProductItemFromAPI {
  id: string;
  title: string;
  price: number;
  images: string[];
  slug: string;
  sold: boolean;
  rating?: number;
  category?: string;
  condition?: Condition;
  stock?: number;
  brand?: string;
}

export interface StoreOfferItemFromAPI {
  id: string;
  name: string;
  description: string;
  quantity: string | null;
  unit: string | null;
  imageUrls: string[];
}

export interface StoreDataFromAPI {
  id: string;
  storeName: string;
  storeSlug: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  description: string | null;
  locationCity: string | null;
  totalProducts: number;
  totalPublishedProducts: number;
  totalSoldProducts: number;
  storeOverallRating: number;
  joinDate: string;
  products: ProductItemFromAPI[];
  storeOffers: StoreOfferItemFromAPI[] | null;
  sellerPhoneNumber: string | null;
}

export default function StorePage({ params }: { params: { id: string } }) {
  const [storeData, setStoreData] = useState<StoreDataFromAPI | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [productsForDisplay, setProductsForDisplay] = useState<ProductItem[]>(
    []
  );

  const [isFollowingStore, setIsFollowingStore] = useState(false);
  const [isTogglingFollow, setIsTogglingFollow] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [openOfferAccordionItems, setOpenOfferAccordionItems] = useState<
    Record<string, boolean>
  >({});

  // Transform API product to format yang dibutuhkan ProductCard
  const transformApiProductToCardProduct = (
    apiProduct: ProductItemFromAPI
  ): ProductItem => {
    return {
      id: apiProduct.id,
      title: apiProduct.title,
      price: apiProduct.price,
      images: apiProduct.images.map((url) => ({ url })), // Convert string[] ke { url: string }[]
      slug: apiProduct.slug,
      condition: apiProduct.condition,
      category: apiProduct.category,
      sellerInfo: {
        name: storeData?.storeName || "Toko Terpercaya",
      },
    };
  };

  const toggleOfferAccordionItem = (id: string) => {
    setOpenOfferAccordionItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    const fetchStoreData = async () => {
      if (!params.id) {
        setIsLoading(false);
        toast.error("ID Toko tidak valid.");
        return;
      }
      setIsLoading(true);
      try {
        const rawDataFromService = (await storeService.getStoreById(
          params.id
        )) as unknown as StoreDataFromAPI;

        console.log(
          "STORE PAGE - RAW DATA FROM API/SERVICE (useEffect):",
          JSON.stringify(rawDataFromService, null, 2)
        );

        if (!rawDataFromService) {
          toast.error("Data toko tidak ditemukan.");
          setStoreData(null);
          setProductsForDisplay([]);
          setIsLoading(false);
          return;
        }

        setStoreData(rawDataFromService);

        // Transform produk setelah storeData di-set
        const transformedProducts = (rawDataFromService.products || []).map(
          (apiProduct) => ({
            id: apiProduct.id,
            title: apiProduct.title,
            price: apiProduct.price,
            images: apiProduct.images.map((url) => ({ url })),
            slug: apiProduct.slug,
            condition: apiProduct.condition,
            category: apiProduct.category,
            sellerInfo: {
              name: rawDataFromService.storeName,
            },
          })
        );
        setProductsForDisplay(transformedProducts);

        if (transformedProducts.length > 0) {
          console.log("Transformed Products for Display:", transformedProducts);
          transformedProducts.forEach((p) => {
            if (!p.images || p.images.length === 0) {
              console.warn(
                `Produk ID ${p.id} ("${p.title}") tidak memiliki gambar setelah transformasi.`
              );
            }
          });
        }
      } catch (error) {
        console.error("Error fetching store data:", error);
        const errorMessage =
          error instanceof Error ? error.message : "Gagal memuat data toko";
        toast.error(errorMessage);
        setStoreData(null);
        setProductsForDisplay([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStoreData();
  }, [params.id]);

  const toggleFollow = async () => {
    if (isTogglingFollow || !storeData) return;
    setIsTogglingFollow(true);
    try {
      const storeOrSellerId = storeData.id;

      if (isFollowingStore) {
        await storeService.unfollowStore(storeOrSellerId);
        toast.success(`Berhenti mengikuti ${storeData.storeName}`);
      } else {
        await storeService.followStore(storeOrSellerId);
        toast.success(`Mengikuti ${storeData.storeName}`);
      }
      setIsFollowingStore(!isFollowingStore);
    } catch (error) {
      console.error("Error toggling follow:", error);
      toast.error("Gagal mengubah status mengikuti");
    } finally {
      setIsTogglingFollow(false);
    }
  };

  const shareStore = (platform: string) => {
    if (!storeData) return;
    const url = window.location.href;
    const text = `Kunjungi toko ${storeData.storeName} di platform Anda!`;
    let shareUrl = "";
    switch (platform) {
      case "whatsapp":
        shareUrl = `https://wa.me/?text=${encodeURIComponent(text + " " + url)}`;
        break;
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;
      default:
        return;
    }
    window.open(shareUrl, "_blank");
    setShowShareMenu(false);
  };

  const handleContactSeller = () => {
    if (storeData?.sellerPhoneNumber) {
      let phoneNumber = storeData.sellerPhoneNumber.replace(/\D/g, "");
      if (phoneNumber.startsWith("0")) {
        phoneNumber = "62" + phoneNumber.substring(1);
      } else if (phoneNumber.length > 0 && !phoneNumber.startsWith("62")) {
        phoneNumber = "62" + phoneNumber;
      }

      if (!phoneNumber.startsWith("62") || phoneNumber.length < 10) {
        toast.error("Format nomor telepon penjual tidak valid untuk WhatsApp.");
        return;
      }

      const message = `Halo ${storeData.storeName}, saya tertarik untuk berkolaborasi terkait penawaran material yang Anda tampilkan di platform Anda. Bisakah kita diskusikan lebih lanjut?`;
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank");
    } else {
      toast.error("Nomor kontak penjual tidak tersedia untuk kolaborasi.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center bg-gray-100 py-10">
        <div className="text-center">
          <FiLoader className="w-12 h-12 animate-spin text-teal-600 mx-auto" />
          <p className="mt-3 text-gray-700 text-lg">Memuat data toko...</p>
        </div>
      </div>
    );
  }

  if (!storeData) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center bg-gray-100 py-10">
        <div className="text-center p-8 bg-white rounded-lg shadow-xl max-w-md">
          <FaStore className="mx-auto text-5xl text-gray-400 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Toko Tidak Ditemukan
          </h2>
          <p className="text-gray-600">
            Maaf, kami tidak dapat menemukan informasi untuk toko ini. Silakan
            cek kembali atau coba toko lain.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-24 pb-8">
      <div className="w-full max-w-[1200px] mx-auto space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div
            className={`relative h-48 sm:h-56 md:h-64 ${storeData.bannerUrl ? "" : "bg-gradient-to-r from-teal-500 to-cyan-600"}`}
          >
            {storeData.bannerUrl ? (
              <Image
                src={storeData.bannerUrl}
                alt={`Banner ${storeData.storeName}`}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-cyan-600"></div>
            )}
            <div className="absolute -bottom-12 sm:-bottom-14 left-4 sm:left-6 md:left-8">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32">
                <Image
                  src={storeData.logoUrl || "/images/default-store-logo.png"}
                  alt={`Logo ${storeData.storeName}`}
                  fill
                  className="rounded-full object-cover border-4 sm:border-[5px] border-white shadow-xl bg-gray-200"
                  sizes="(max-width: 640px) 96px, (max-width: 768px) 112px, 128px"
                  priority
                />
              </div>
            </div>
          </div>
          <div className="p-4 sm:p-6 pt-8 sm:pt-12 md:pt-16">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-1.5">
                  {storeData.storeName}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 mb-4">
                  {storeData.locationCity && (
                    <div className="flex items-center gap-1.5">
                      <FaMapMarkerAlt className="flex-shrink-0 text-red-600" />
                      <span>{storeData.locationCity}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <FaStar className="text-yellow-400 flex-shrink-0" />
                    <span>
                      {storeData.storeOverallRating.toFixed(1)} Rating
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span>Bergabung: {storeData.joinDate}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3 text-xs sm:text-sm text-gray-700 mb-4 max-w-lg">
                  <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg border border-slate-200">
                    <FaShoppingBag className="text-green-500 text-base flex-shrink-0" />
                    <div className="h-8 w-px bg-slate-300"></div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">
                        {storeData.totalPublishedProducts.toLocaleString()}
                      </span>
                      <span className="text-slate-600 text-[11px] sm:text-xs">
                        Produk Aktif
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg border border-slate-200">
                    <FiPackage className="text-orange-500 text-base flex-shrink-0" />
                    <div className="h-8 w-px bg-slate-300"></div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">
                        {storeData.totalSoldProducts.toLocaleString()}
                      </span>
                      <span className="text-slate-600 text-[11px] sm:text-xs">
                        Produk Terjual
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
                <div className="relative w-full sm:w-auto">
                  <button
                    onClick={() => setShowShareMenu((prev) => !prev)}
                    className="w-full sm:w-auto p-2.5 text-gray-600 hover:text-teal-600 hover:bg-gray-100 rounded-lg border border-gray-300 flex items-center justify-center"
                    title="Bagikan Toko"
                  >
                    <FaShareAlt size={18} />
                  </button>
                  {showShareMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border p-2 z-20">
                      <button
                        onClick={() => shareStore("whatsapp")}
                        className="flex items-center gap-3 w-full p-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                      >
                        <FaWhatsapp className="text-green-500 text-lg" /> Share
                        ke WhatsApp
                      </button>
                      <button
                        onClick={() => shareStore("facebook")}
                        className="flex items-center gap-3 w-full p-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                      >
                        <FaFacebook className="text-blue-600 text-lg" /> Share
                        ke Facebook
                      </button>
                      <button
                        onClick={() => shareStore("twitter")}
                        className="flex items-center gap-3 w-full p-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                      >
                        <FaTwitter className="text-sky-500 text-lg" /> Share ke
                        Twitter
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {storeData.description && (
              <div className="mt-2 sm:mt-0 text-sm text-gray-700 bg-slate-50 p-3.5 sm:p-4 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-gray-800 mb-1.5">
                  Deskripsi Toko:
                </h3>
                <p className="whitespace-pre-wrap leading-relaxed">
                  {storeData.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Penawaran Material Toko */}
        {storeData.storeOffers && storeData.storeOffers.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-3">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2.5">
                  <FiPackage className="text-teal-600 w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
                  <span>Penawaran Material dari Toko</span>
                </h2>
                {storeData.sellerPhoneNumber && (
                  <button
                    onClick={handleContactSeller}
                    className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors text-xs sm:text-sm font-medium shadow-sm active:bg-green-700"
                  >
                    <FaWhatsapp className="w-4 h-4" />
                    Hubungi untuk Kolaborasi
                  </button>
                )}
              </div>
              <div className="space-y-3 sm:space-y-4">
                {storeData.storeOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-500"
                  >
                    <button
                      onClick={() => toggleOfferAccordionItem(offer.id)}
                      className="w-full flex justify-between items-center p-3 sm:p-4 bg-slate-50 hover:bg-slate-100 focus:outline-none transition-colors text-left"
                    >
                      <span className="font-medium text-gray-800 text-sm sm:text-base">
                        {offer.name}
                      </span>
                      {openOfferAccordionItems[offer.id] ? (
                        <FiChevronUp className="w-5 h-5 text-teal-600 flex-shrink-0" />
                      ) : (
                        <FiChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                      )}
                    </button>
                    {openOfferAccordionItems[offer.id] && (
                      <div className="p-3 sm:p-4 border-t border-gray-200 bg-white">
                        <p className="text-xs sm:text-sm text-gray-700 mb-2.5 whitespace-pre-wrap leading-relaxed">
                          {offer.description}
                        </p>
                        {(offer.quantity || offer.unit) && (
                          <p className="text-xs sm:text-sm text-gray-600 mb-3">
                            Ketersediaan:{" "}
                            <span className="font-semibold text-teal-700">
                              {offer.quantity || "-"} {offer.unit || ""}
                            </span>
                          </p>
                        )}
                        {offer.imageUrls && offer.imageUrls.length > 0 && (
                          <div className="mt-2 sm:mt-3">
                            <p className="text-xs font-medium text-gray-500 mb-1.5 sm:mb-2">
                              Galeri Material:
                            </p>
                            <div className="flex flex-wrap gap-2 sm:gap-2.5">
                              {offer.imageUrls.map((imgUrl, idx) => (
                                <div
                                  key={idx}
                                  className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-md border overflow-hidden bg-gray-100 shadow-sm"
                                >
                                  <Image
                                    src={imgUrl}
                                    alt={`${offer.name} - gambar ${idx + 1}`}
                                    fill
                                    className="object-cover"
                                    sizes="80px"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(!storeData.storeOffers || storeData.storeOffers.length === 0) &&
          !isLoading && (
            <div className="bg-white rounded-xl shadow-lg p-6 text-center text-gray-500">
              <FiPackage className="mx-auto text-3xl text-gray-400 mb-3" />
              Toko ini belum memiliki penawaran material.
            </div>
          )}

        {/* Products Section */}
        <div className="bg-white rounded-xl overflow-hidden">
          <div className="p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2.5 text-gray-800">
              <FaShoppingBag className="text-orange-500 w-5 h-5 sm:w-6 sm:h-6" />
              Produk Dijual oleh Toko
            </h2>
            {productsForDisplay && productsForDisplay.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
                {productsForDisplay.map((productItem) => (
                  <StoreDisplayProductCard
                    key={productItem.id}
                    product={productItem}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FaStore className="mx-auto text-4xl text-gray-400 mb-4" />
                <p className="text-lg">
                  Belum ada produk yang dijual oleh toko ini.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
