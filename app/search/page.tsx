/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiLoader,
  FiInbox,
  FiFilter,
  FiX,
  FiChevronDown,
  FiChevronUp,
  FiStar,
  FiGrid,
  FiList,
} from "react-icons/fi";
import type { ProductFromAPI } from "@/types";
import SearchBar from "@/app/components/searchbar/SearchBar";
import ProductCard from "@/app/components/products/ProductCard";
import { toast } from "react-hot-toast";

// Filter section types
type FilterOption = {
  id: string;
  name: string;
  count: number;
  checked: boolean;
};

type PriceRange = {
  min: string;
  max: string;
};

// Static category data - Replace with your actual categories
const categories = [
  { id: "electronics", name: "Elektronik", icon: "💻" },
  { id: "fashion", name: "Fashion", icon: "👕" },
  { id: "home", name: "Rumah Tangga", icon: "🏠" },
  { id: "hobby", name: "Hobi", icon: "🎮" },
  { id: "beauty", name: "Kecantikan", icon: "💄" },
  { id: "sports", name: "Olahraga", icon: "⚽" },
  { id: "books", name: "Buku", icon: "📚" },
  { id: "phones", name: "Handphone", icon: "📱" },
];

// Skeleton Card
const SkeletonCard = () => (
  <div className="bg-white rounded-xl shadow-sm overflow-hidden h-full">
    <div className="w-full h-38 bg-gray-200 animate-shimmer"></div>
    <div className="p-4">
      <div className="h-4 bg-gray-200 animate-shimmer rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-gray-200 animate-shimmer rounded w-1/2 mb-4"></div>
      <div className="h-3 bg-gray-200 animate-shimmer rounded w-1/3 mb-2"></div>
      <div className="mt-4 pt-3 border-t border-gray-100">
        <div className="h-5 bg-gray-200 animate-shimmer rounded w-1/4 mb-2"></div>
        <div className="h-3 bg-gray-200 animate-shimmer rounded w-1/5"></div>
      </div>
    </div>
  </div>
);

// Filter section component
const FilterSection = ({
  conditions,
  setConditions,
  priceRange,
  setPriceRange,
  locations,
  setLocations,
}: {
  conditions: FilterOption[];
  setConditions: (val: FilterOption[]) => void;
  priceRange: PriceRange;
  setPriceRange: (val: PriceRange) => void;
  locations: FilterOption[];
  setLocations: (val: FilterOption[]) => void;
}) => {
  const [sectionsOpen, setSectionsOpen] = useState({
    condition: true,
    price: true,
    location: true,
  });

  const toggleSection = (section: keyof typeof sectionsOpen) => {
    setSectionsOpen({
      ...sectionsOpen,
      [section]: !sectionsOpen[section],
    });
  };

  const handleConditionChange = (id: string) => {
    setConditions(
      conditions.map((condition) =>
        condition.id === id
          ? { ...condition, checked: !condition.checked }
          : condition
      )
    );
  };

  const handleLocationChange = (id: string) => {
    setLocations(
      locations.map((location) =>
        location.id === id
          ? { ...location, checked: !location.checked }
          : location
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Condition Filter */}
      <div className="border-b border-gray-200 pb-4">
        <button
          className="w-full flex justify-between items-center font-medium text-gray-800"
          onClick={() => toggleSection("condition")}
        >
          Kondisi
          {sectionsOpen.condition ? <FiChevronUp /> : <FiChevronDown />}
        </button>

        {sectionsOpen.condition && (
          <div className="mt-3 space-y-2">
            {conditions.map((condition) => (
              <label
                key={condition.id}
                className="flex items-center custom-checkbox"
              >
                <input
                  type="checkbox"
                  checked={condition.checked}
                  onChange={() => handleConditionChange(condition.id)}
                  className="hidden"
                />
                <span className="checkmark"></span>
                <span className="ml-2 text-sm text-gray-700">
                  {condition.name}
                </span>
                <span className="ml-auto text-xs text-gray-500">
                  ({condition.count})
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Range Filter */}
      <div className="border-b border-gray-200 pb-4">
        <button
          className="w-full flex justify-between items-center font-medium text-gray-800"
          onClick={() => toggleSection("price")}
        >
          Rentang Harga
          {sectionsOpen.price ? <FiChevronUp /> : <FiChevronDown />}
        </button>

        {sectionsOpen.price && (
          <div className="mt-3 space-y-3">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Min"
                value={priceRange.min}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, min: e.target.value })
                }
                className="flex-1 w-full border border-gray-300 rounded-md py-1 px-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              <span className="text-gray-500">-</span>
              <input
                type="text"
                placeholder="Max"
                value={priceRange.max}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, max: e.target.value })
                }
                className="flex-1 w-full border border-gray-300 rounded-md py-1 px-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Price range buttons */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "< Rp100rb", min: "0", max: "100000" },
                { label: "< Rp200rb", min: "0", max: "200000" },
                { label: "Rp200rb - Rp500rb", min: "200000", max: "500000" },
                { label: "> Rp500rb", min: "500000", max: "" },
              ].map((range, idx) => (
                <button
                  key={idx}
                  className="text-xs border border-gray-300 rounded-md py-1 px-2 hover:border-teal-500 hover:text-teal-500"
                  onClick={() =>
                    setPriceRange({ min: range.min, max: range.max })
                  }
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Location Filter */}
      <div className="pb-4">
        <button
          className="w-full flex justify-between items-center font-medium text-gray-800"
          onClick={() => toggleSection("location")}
        >
          Lokasi
          {sectionsOpen.location ? <FiChevronUp /> : <FiChevronDown />}
        </button>

        {sectionsOpen.location && (
          <div className="mt-3 space-y-2">
            {locations.map((location) => (
              <label
                key={location.id}
                className="flex items-center custom-checkbox"
              >
                <input
                  type="checkbox"
                  checked={location.checked}
                  onChange={() => handleLocationChange(location.id)}
                  className="hidden"
                />
                <span className="checkmark"></span>
                <span className="ml-2 text-sm text-gray-700">
                  {location.name}
                </span>
                <span className="ml-auto text-xs text-gray-500">
                  ({location.count})
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Filter drawer for mobile
const MobileFilterDrawer = ({
  isOpen,
  setIsOpen,
  conditions,
  setConditions,
  priceRange,
  setPriceRange,
  locations,
  setLocations,
  applyFilters,
}: {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  conditions: FilterOption[];
  setConditions: (val: FilterOption[]) => void;
  priceRange: PriceRange;
  setPriceRange: (val: PriceRange) => void;
  locations: FilterOption[];
  setLocations: (val: FilterOption[]) => void;
  applyFilters: () => void;
}) => (
  <>
    {/* Overlay */}
    {isOpen && (
      <div
        className="fixed inset-0 bg-black/40 bg-opacity-50 z-40 md:hidden"
        onClick={() => setIsOpen(false)}
      />
    )}

    {/* Drawer */}
    <div
      className={`fixed bottom-0 inset-x-0 z-50 bg-white rounded-t-2xl transform ${
        isOpen ? "translate-y-0" : "translate-y-full"
      } transition-transform duration-300 md:hidden max-h-[80vh] flex flex-col`}
    >
      <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white flex-shrink-0">
        <h3 className="font-medium text-gray-800">Filter</h3>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1 rounded-full hover:bg-gray-100"
        >
          <FiX />
        </button>
      </div>

      <div className="p-4 overflow-y-auto flex-grow">
        {/* Filter content - same as sidebar */}
        <FilterSection
          conditions={conditions}
          setConditions={setConditions}
          priceRange={priceRange}
          setPriceRange={setPriceRange}
          locations={locations}
          setLocations={setLocations}
        />
      </div>

      <div className="p-4 border-t border-gray-200 flex space-x-3 flex-shrink-0">
        <button
          className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-600 font-medium"
          onClick={() => {
            setConditions(conditions.map((c) => ({ ...c, checked: false })));
            setPriceRange({ min: "", max: "" });
            setLocations(locations.map((l) => ({ ...l, checked: false })));
          }}
        >
          Reset
        </button>
        <button
          className="flex-1 py-2 bg-teal-600 text-white rounded-lg font-medium"
          onClick={() => {
            applyFilters();
            setIsOpen(false);
          }}
        >
          Terapkan
        </button>
      </div>
    </div>
  </>
);

function SearchResults() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams?.get("q") || "";
  const categoryParam = searchParams?.get("category") || "";

  const [results, setResults] = useState<ProductFromAPI[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>(categoryParam);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set());

  // Filter states
  const [conditions, setConditions] = useState<FilterOption[]>([
    { id: "new", name: "Baru", count: 120, checked: false },
    { id: "like-new", name: "Seperti Baru", count: 85, checked: false },
    { id: "good", name: "Baik", count: 210, checked: false },
    { id: "used", name: "Bekas", count: 340, checked: false },
  ]);

  const [priceRange, setPriceRange] = useState<PriceRange>({
    min: "",
    max: "",
  });

  const [locations, setLocations] = useState<FilterOption[]>([
    { id: "jakarta", name: "Jakarta", count: 235, checked: false },
    { id: "bandung", name: "Bandung", count: 98, checked: false },
    { id: "surabaya", name: "Surabaya", count: 87, checked: false },
    { id: "jogja", name: "Yogyakarta", count: 65, checked: false },
    { id: "semarang", name: "Semarang", count: 44, checked: false },
  ]);

  // Add this useEffect to fetch wishlist data
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const response = await fetch("/api/wishlist");
        if (response.ok) {
          const data = await response.json();
          const wishlistIds = new Set<string>(
            data.map((item: any) => item.productId)
          );
          setWishlistItems(wishlistIds);
        }
      } catch (error) {
        console.error("Failed to fetch wishlist:", error);
      }
    };
    fetchWishlist();
  }, []);

  // Update the handleWishlistChange function
  const handleWishlistToggle = async (productId: string) => {
    const isCurrentlyInWishlist = wishlistItems.has(productId);

    try {
      const method = isCurrentlyInWishlist ? "DELETE" : "POST";
      const product = results.find((p) => p.id === productId);

      // Debug log untuk melihat data yang dikirim
      const requestData = {
        productId: productId,
        productName: product?.title,
        productImage:
          product?.images?.[0]?.url || "/images/placeholder-product.svg",
        price: product?.price,
        sellerName: product?.sellerInfo?.name,
      };

      console.log("Sending wishlist request:", { method, requestData });

      const response = await fetch(
        `/api/wishlist${method === "DELETE" ? `?productId=${productId}` : ""}`,
        {
          method,
          headers: {
            "Content-Type": "application/json",
          },
          body: method === "DELETE" ? undefined : JSON.stringify(requestData),
        }
      );

      if (!response.ok) {
        const errorData = await response.text();
        console.error("Wishlist API error:", errorData);
        throw new Error(`Failed to update wishlist: ${response.status}`);
      }

      // Update local state
      setWishlistItems((prev) => {
        const newSet = new Set(prev);
        if (isCurrentlyInWishlist) {
          newSet.delete(productId);
        } else {
          newSet.add(productId);
        }
        return newSet;
      });
    } catch (error) {
      console.error("Failed to update wishlist:", error);
      toast.error("Gagal mengubah wishlist");
    }
  };

  const applyFilters = () => {
    fetchResults();
  };

  const handleCategoryClick = (categoryId: string) => {
    setActiveCategory(categoryId);
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("category", categoryId);
    router.push(`/search?${params.toString()}`);
  };

  const fetchResults = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let apiUrl = `/api/products?search=${encodeURIComponent(query)}&limit=20&getFilters=true`;
      if (activeCategory)
        apiUrl += `&category=${encodeURIComponent(activeCategory)}`;
      const selectedConditions = conditions
        .filter((c) => c.checked)
        .map((c) => c.id);
      if (selectedConditions.length > 0)
        apiUrl += `&conditions=${selectedConditions.join(",")}`;
      if (priceRange.min) apiUrl += `&minPrice=${priceRange.min}`;
      if (priceRange.max) apiUrl += `&maxPrice=${priceRange.max}`;
      const selectedLocations = locations
        .filter((l) => l.checked)
        .map((l) => l.id);
      if (selectedLocations.length > 0)
        apiUrl += `&locations=${selectedLocations.join(",")}`;

      const res = await fetch(apiUrl);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Gagal mengambil hasil pencarian.");
      }
      const data = await res.json();
      setResults(data?.data || []);
      // Update filter data if available
      if (data.filters) {
        setConditions(data.filters.conditions || conditions);
        setLocations(data.filters.locations || locations);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (query) {
      fetchResults();
    } else {
      setResults([]);
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, activeCategory]);

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row gap-6 lg:gap-8">
        {/* Sidebar Filter - Hidden on mobile */}
        <aside className="hidden md:block w-64 lg:w-54 flex-shrink-0">
          <div className="sticky top-32 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <h2 className="font-semibold text-gray-800 text-lg mb-4 flex items-center">
              <FiFilter className="mr-2" /> Filter
            </h2>
            <FilterSection
              conditions={conditions}
              setConditions={setConditions}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              locations={locations}
              setLocations={setLocations}
            />
            <button
              onClick={applyFilters}
              className="w-full mt-4 py-2 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 transition-colors"
            >
              Terapkan Filter
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 w-99 pl-1  sm:min-w-[1000px]">
          {/* Result header */}
          <div className="flex flex-col sm:flex-row items-center sm:items-center justify-between mb-6 gap-4">
            <div>
              {query && !isLoading && (
                <h1 className="text-xl font-semibold text-gray-800 break-words">
                  Hasil untuk:{" "}
                  <span className="text-teal-600">&quot;{query}&quot;</span>
                  {results.length > 0 && (
                    <span className="text-sm font-normal text-gray-500 ml-2">
                      ({results.length} produk)
                    </span>
                  )}
                </h1>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  aria-label="Grid View"
                  className={`p-2 ${viewMode === "grid" ? "bg-teal-50 text-teal-600" : "bg-white text-gray-600"}`}
                  onClick={() => setViewMode("grid")}
                >
                  <FiGrid size={18} />
                </button>
                <button
                  aria-label="List View"
                  className={`p-2 ${viewMode === "list" ? "bg-teal-50 text-teal-600" : "bg-white text-gray-600"}`}
                  onClick={() => setViewMode("list")}
                >
                  <FiList size={18} />
                </button>
              </div>

              <button
                className="md:hidden flex items-center justify-center px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-gray-700"
                onClick={() => setShowMobileFilter(true)}
              >
                <FiFilter className="mr-2" /> Filter
              </button>
            </div>
          </div>

          {/* Category scrolling row */}
          <div className="overflow-x-auto hide-scrollbar mb-6">
            <div className="flex space-x-2 py-2 min-w-max">
              <button
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === "" ? "bg-teal-600 text-white" : "bg-gray-100 text-gray-800 hover:bg-gray-200"}`}
                onClick={() => handleCategoryClick("")}
              >
                Semua
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center ${activeCategory === category.id ? "bg-teal-600 text-white" : "bg-gray-100 text-gray-800 hover:bg-gray-200"}`}
                  onClick={() => handleCategoryClick(category.id)}
                >
                  <span className="mr-1.5">{category.icon}</span>{" "}
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid / List */}
          {isLoading ? (
            <div className="grid grid-cols-3 md:grid-cols-4 flex-col justify-center items-center lg:grid-cols-5 gap-4">
              {Array(8)
                .fill(0)
                .map((_, i) => (
                  <SkeletonCard key={`search-skeleton-${i}`} />
                ))}
            </div>
          ) : error ? (
            <div className="text-center py-10 text-red-600 bg-red-50 p-4 rounded-lg shadow-sm">
              <p className="font-semibold">Oops! Terjadi Kesalahan</p>
              <p>{error}</p>
            </div>
          ) : results.length > 0 ? (
            <div
              className={`grid ${viewMode === "grid" ? "grid-cols-2 md:grid-cols-4 lg:grid-cols-5" : "grid-cols-2"} gap-4 justify-items-center`}
            >
              {results.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    slug: product.slug,
                    title: product.title,
                    price: product.price, // Convert back to cents for ProductCard
                    images: product.images,
                    condition: product.condition?.toLowerCase() || "used",
                    sellerName: product.sellerInfo?.name || "Penjual",
                    storeId: product.sellerInfo?.id || product.id,
                    storeName: product.sellerInfo?.name || "Toko",
                    storeImage: product.sellerInfo?.logoUrl || undefined,
                  }}
                  isInWishlist={wishlistItems.has(product.id)}
                  onWishlistToggle={handleWishlistToggle}
                />
              ))}
            </div>
          ) : query ? (
            <div className="text-center py-16 bg-gray-50 rounded-lg">
              <FiInbox className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h2 className="text-xl font-semibold text-gray-700">
                Tidak Ada Produk Ditemukan
              </h2>
              <p className="text-gray-500 mt-1">
                Coba kata kunci lain atau ubah filter Anda.
              </p>
            </div>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold text-gray-700">
                Halaman Pencarian
              </h2>
              <p className="text-gray-500 mt-1">
                Gunakan bar pencarian di atas untuk mencari produk.
              </p>
            </div>
          )}
        </main>
      </div>

      <MobileFilterDrawer
        isOpen={showMobileFilter}
        setIsOpen={setShowMobileFilter}
        conditions={conditions}
        setConditions={setConditions}
        priceRange={priceRange}
        setPriceRange={setPriceRange}
        locations={locations}
        setLocations={setLocations}
        applyFilters={applyFilters}
      />
    </div>
  );
}

export default function SearchPageContainer() {
  return (
    <div className="pt-24">
      <header className="bg-white w-full py-4 shadow-sm sticky top-16 z-996 rounded-b-lg">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-10 bg-gray-200 rounded-full animate-pulse max-w-6xl mx-auto"></div>
            }
          >
            {/* Centered SearchBar Wrapper */}
            <div className="w-100 sm:w-3xl mx-auto">
              <SearchBar
                placeholder="Temukan barang bekas impianmu..."
                className="w-full"
              />
            </div>
          </Suspense>
        </div>
      </header>

      <div className="py-6">
        <Suspense
          fallback={
            <div className="flex justify-center items-center min-h-[calc(100vh-8rem)]">
              <FiLoader className="animate-spin text-3xl text-teal-500" />
            </div>
          }
        >
          <SearchResults />
        </Suspense>
      </div>
    </div>
  );
}
