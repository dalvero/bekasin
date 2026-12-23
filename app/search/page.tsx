"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { useSession } from "next-auth/react";
import {
  FiLoader,
  FiInbox,
  FiFilter,
  FiX,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";
import type { ProductCatalogItem } from "@/types/product";
import SearchBar from "@/app/components/searchbar/SearchBar";
import ProductCard from "@/app/components/products/ProductCard";
import { CustomSelect } from "@/app/components/ui/CustomSelect";
import { showToast } from "@/app/components/CustomToast";
import { startNavigationProgress } from "@/app/components/NavigationProgress";

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "popular", label: "Terpopuler" },
  { value: "price_asc", label: "Harga Terendah" },
  { value: "price_desc", label: "Harga Tertinggi" },
] as const;

type FilterOption = {
  id: string;
  name: string;
  count: number;
  checked: boolean;
};

type CategoryOption = {
  id: string;
  name: string;
  count: number;
};

type PriceRange = {
  min: string;
  max: string;
};

const SkeletonCard = () => (
  <div className="bg-white rounded-lg border border-gray-100 overflow-hidden h-full">
    <div className="w-full aspect-square bg-gray-200 animate-pulse" />
    <div className="p-2.5 space-y-2">
      <div className="h-2.5 bg-gray-200 animate-pulse rounded w-1/3" />
      <div className="h-3 bg-gray-200 animate-pulse rounded w-full" />
      <div className="h-3.5 bg-gray-200 animate-pulse rounded w-1/2" />
    </div>
  </div>
);

const PRICE_PRESETS = [
  { label: "< Rp100rb", min: "0", max: "100000" },
  { label: "< Rp200rb", min: "0", max: "200000" },
  { label: "Rp200–500rb", min: "200000", max: "500000" },
  { label: "> Rp500rb", min: "500000", max: "" },
];

function FilterSection({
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
}) {
  const [sectionsOpen, setSectionsOpen] = useState({
    condition: true,
    price: true,
    location: true,
  });

  const toggleOption = (
    list: FilterOption[],
    setter: (val: FilterOption[]) => void,
    id: string
  ) => {
    setter(
      list.map((opt) => (opt.id === id ? { ...opt, checked: !opt.checked } : opt))
    );
  };

  return (
    <div className="space-y-4 text-sm">
      {/* Kondisi */}
      {conditions.length > 0 && (
        <div className="border-b border-gray-100 pb-3.5">
          <button
            type="button"
            className="w-full flex justify-between items-center font-medium text-gray-800"
            onClick={() =>
              setSectionsOpen((prev) => ({
                ...prev,
                condition: !prev.condition,
              }))
            }
          >
            <span>Kondisi</span>
            {sectionsOpen.condition ? <FiChevronUp /> : <FiChevronDown />}
          </button>
          {sectionsOpen.condition && (
            <div className="mt-2.5 space-y-2">
              {conditions.map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center gap-2 cursor-pointer text-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={() =>
                      toggleOption(conditions, setConditions, opt.id)
                    }
                    className="rounded border-gray-300 text-teal-600 focus:ring-0"
                  />
                  <span className="truncate">{opt.name}</span>
                  <span className="ml-auto text-xs text-gray-400">
                    ({opt.count})
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rentang Harga */}
      <div className="border-b border-gray-100 pb-3.5">
        <button
          type="button"
          className="w-full flex justify-between items-center font-medium text-gray-800"
          onClick={() =>
            setSectionsOpen((prev) => ({ ...prev, price: !prev.price }))
          }
        >
          <span>Rentang Harga</span>
          {sectionsOpen.price ? <FiChevronUp /> : <FiChevronDown />}
        </button>
        {sectionsOpen.price && (
          <div className="mt-2.5 space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                placeholder="Min"
                value={priceRange.min}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, min: e.target.value })
                }
                className="w-full border border-gray-300 rounded-md py-1.5 px-2 text-xs focus:outline-none focus:border-teal-600"
              />
              <span className="text-gray-400">-</span>
              <input
                type="number"
                min={0}
                placeholder="Max"
                value={priceRange.max}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, max: e.target.value })
                }
                className="w-full border border-gray-300 rounded-md py-1.5 px-2 text-xs focus:outline-none focus:border-teal-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {PRICE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setPriceRange({ min: preset.min, max: preset.max })
                  }
                  className="text-[11px] border border-gray-200 rounded-md py-1 px-1.5 text-gray-600 hover:border-teal-500 hover:text-teal-600 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lokasi */}
      {locations.length > 0 && (
        <div>
          <button
            type="button"
            className="w-full flex justify-between items-center font-medium text-gray-800"
            onClick={() =>
              setSectionsOpen((prev) => ({
                ...prev,
                location: !prev.location,
              }))
            }
          >
            <span>Lokasi</span>
            {sectionsOpen.location ? <FiChevronUp /> : <FiChevronDown />}
          </button>
          {sectionsOpen.location && (
            <div className="mt-2.5 space-y-2 max-h-48 overflow-y-auto pr-1">
              {locations.map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center gap-2 cursor-pointer text-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={() =>
                      toggleOption(locations, setLocations, opt.id)
                    }
                    className="rounded border-gray-300 text-teal-600 focus:ring-0"
                  />
                  <span className="truncate">{opt.name}</span>
                  <span className="ml-auto text-xs text-gray-400">
                    ({opt.count})
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function mergeChecked(
  incoming: FilterOption[],
  previous: FilterOption[]
): FilterOption[] {
  const checkedSet = new Set(
    previous.filter((o) => o.checked).map((o) => o.id)
  );
  return incoming.map((o) => ({ ...o, checked: checkedSet.has(o.id) }));
}

function SearchResults() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const query = (searchParams?.get("q") || "").trim();
  const categoryParam = (searchParams?.get("category") || "").trim();

  const [results, setResults] = useState<ProductCatalogItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [conditions, setConditions] = useState<FilterOption[]>([]);
  const [locations, setLocations] = useState<FilterOption[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRange>({
    min: "",
    max: "",
  });
  const [sort, setSort] = useState<"newest" | "popular" | "price_asc" | "price_desc">(
    "newest"
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set());
  const abortRef = useRef<AbortController | null>(null);
  const lastFilterQueryRef = useRef<string | null>(null);

  // Muat wishlist user 1 kali saat login
  useEffect(() => {
    if (!session?.user?.id) {
      setWishlistItems(new Set());
      return;
    }
    let cancelled = false;
    fetch("/api/wishlist")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const list: { productId: string }[] = Array.isArray(data.wishlist)
          ? data.wishlist
          : [];
        setWishlistItems(new Set(list.map((item) => item.productId)));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  const handleWishlistToggle = async (productId: string) => {
    if (!session?.user) {
      showToast("Silakan login untuk menggunakan wishlist", "error");
      return;
    }
    const isIn = wishlistItems.has(productId);
    try {
      const res = await fetch(
        isIn
          ? `/api/wishlist?productId=${encodeURIComponent(productId)}`
          : "/api/wishlist",
        {
          method: isIn ? "DELETE" : "POST",
          headers: isIn ? undefined : { "Content-Type": "application/json" },
          body: isIn ? undefined : JSON.stringify({ productId }),
        }
      );
      if (!res.ok) throw new Error("Gagal mengubah wishlist");
      setWishlistItems((prev) => {
        const next = new Set(prev);
        if (isIn) next.delete(productId);
        else next.add(productId);
        return next;
      });
      showToast(
        isIn ? "Dihapus dari wishlist!" : "Ditambahkan ke wishlist!",
        "success"
      );
    } catch {
      showToast("Gagal mengubah wishlist", "error");
    }
  };

  const fetchResults = useCallback(
    async (targetPage = 1, append = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (append) setIsLoadingMore(true);
      else setIsLoading(true);
      setError(null);

      try {
        const needFilters = !append && lastFilterQueryRef.current !== query;
        const params = new URLSearchParams({
          limit: "24",
          page: String(targetPage),
          sort,
        });
        if (needFilters) params.set("getFilters", "true");
        if (query) params.set("search", query);
        if (categoryParam) params.set("category", categoryParam);
        const selectedConditions = conditions
          .filter((c) => c.checked)
          .map((c) => c.id);
        if (selectedConditions.length > 0) {
          params.set("conditions", selectedConditions.join(","));
        }
        if (priceRange.min) params.set("minPrice", priceRange.min);
        if (priceRange.max) params.set("maxPrice", priceRange.max);
        const selectedLocations = locations
          .filter((l) => l.checked)
          .map((l) => l.id);
        if (selectedLocations.length > 0) {
          params.set("locations", selectedLocations.join(","));
        }

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Gagal mengambil hasil pencarian.");
        }

        const incoming: ProductCatalogItem[] = Array.isArray(json.data)
          ? json.data
          : [];
        setResults((prev) => (append ? [...prev, ...incoming] : incoming));
        setPage(targetPage);
        setHasMore(Boolean(json.pagination?.hasMore));

        if (json.filters) {
          lastFilterQueryRef.current = query;
          setConditions((prev) =>
            mergeChecked(json.filters.conditions || [], prev)
          );
          setLocations((prev) =>
            mergeChecked(json.filters.locations || [], prev)
          );
          if (Array.isArray(json.filters.categories)) {
            setCategories(json.filters.categories);
          }
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      } finally {
        if (abortRef.current === controller) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [query, categoryParam, sort, conditions, locations, priceRange]
  );

  // Batalkan request yang masih berjalan saat unmount
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // Trigger otomatis saat keyword, kategori, atau sortir berubah
  useEffect(() => {
    fetchResults(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, categoryParam, sort]);

  const handleCategoryClick = (categoryId: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (categoryId) params.set("category", categoryId);
    else params.delete("category");
    startNavigationProgress();
    router.push(`/search?${params.toString()}`);
  };

  const resetFilters = () => {
    setConditions((prev) => prev.map((c) => ({ ...c, checked: false })));
    setLocations((prev) => prev.map((l) => ({ ...l, checked: false })));
    setPriceRange({ min: "", max: "" });
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Filter Desktop */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <div className="sticky top-28 bg-white rounded-xl border border-gray-200 p-4 space-y-4">
            <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
              <FiFilter className="text-teal-600" /> Filter
            </h2>
            <FilterSection
              conditions={conditions}
              setConditions={setConditions}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              locations={locations}
              setLocations={setLocations}
            />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 py-1.5 text-xs font-medium border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => fetchResults(1, false)}
                className="flex-1 py-1.5 text-xs font-medium bg-teal-600 text-white rounded-lg hover:bg-teal-700"
              >
                Terapkan
              </button>
            </div>
          </div>
        </aside>

        {/* Konten Utama */}
        <main className="flex-1 min-w-0">
          {/* Header hasil + sortir */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h1 className="text-lg font-bold text-gray-900 break-words">
                {query ? (
                  <>
                    Hasil untuk:{" "}
                    <span className="text-teal-600">&ldquo;{query}&rdquo;</span>
                  </>
                ) : categoryParam ? (
                  <>
                    Kategori:{" "}
                    <span className="text-teal-600">{categoryParam}</span>
                  </>
                ) : (
                  "Semua Produk"
                )}
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {isLoading
                  ? "Sedang menampilkan produk..."
                  : `Menampilkan ${results.length} produk`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <CustomSelect
                ariaLabel="Urutkan hasil pencarian"
                value={sort}
                options={[...SORT_OPTIONS]}
                onChange={setSort}
              />

              <button
                type="button"
                className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700"
                onClick={() => setShowMobileFilter(true)}
              >
                <FiFilter /> Filter
              </button>
            </div>
          </div>

          {/* Pill Kategori dari DB (tanpa scrollbar) */}
          {categories.length > 0 && (
            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-2 mb-4">
              <div className="flex gap-2 min-w-max">
                <button
                  type="button"
                  onClick={() => handleCategoryClick("")}
                  className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    categoryParam === ""
                      ? "bg-teal-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Semua
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryClick(cat.id)}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      categoryParam.toLowerCase() === cat.id.toLowerCase()
                        ? "bg-teal-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Grid Produk */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
              {Array.from({ length: 10 }, (_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-10 text-red-600 bg-red-50 border border-red-100 p-4 rounded-xl text-sm">
              <p className="font-semibold">Oops! Terjadi Kesalahan</p>
              <p>{error}</p>
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
                {results.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    isInWishlist={wishlistItems.has(product.id)}
                    onWishlistToggle={handleWishlistToggle}
                  />
                ))}
              </div>
              {hasMore && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    disabled={isLoadingMore}
                    onClick={() => fetchResults(page + 1, true)}
                    className="inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-medium bg-white border border-gray-300 text-gray-700 rounded-lg hover:border-teal-600 hover:text-teal-700 disabled:opacity-60 transition-colors"
                  >
                    {isLoadingMore && <FiLoader className="animate-spin w-4 h-4" />}
                    {isLoadingMore ? "Memuat..." : "Muat Lebih Banyak"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-200 space-y-3">
              <FiInbox className="mx-auto h-10 w-10 text-gray-300" />
              <div>
                <h2 className="text-base font-semibold text-gray-800">
                  Tidak Ada Produk Ditemukan
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Coba kata kunci lain atau ubah filter pencarian Anda.
                </p>
              </div>
              {(query || categoryParam) && (
                <button
                  type="button"
                  onClick={() => {
                    resetFilters();
                    startNavigationProgress();
                    router.push("/search");
                  }}
                  className="inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
                >
                  Lihat Semua Produk
                </button>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Drawer Filter Mobile */}
      {showMobileFilter && (
        <div className="fixed inset-0 z-[1000] md:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setShowMobileFilter(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                <FiFilter className="text-teal-600" /> Filter
              </h2>
              <button
                type="button"
                aria-label="Tutup filter"
                onClick={() => setShowMobileFilter(false)}
                className="p-1 text-gray-500 hover:text-gray-800"
              >
                <FiX />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto">
              <FilterSection
                conditions={conditions}
                setConditions={setConditions}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                locations={locations}
                setLocations={setLocations}
              />
            </div>
            <div className="p-4 border-t border-gray-100 flex gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 py-2 text-xs font-medium border border-gray-300 rounded-lg text-gray-600"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  fetchResults(1, false);
                  setShowMobileFilter(false);
                }}
                className="flex-1 py-2 text-xs font-medium bg-teal-600 text-white rounded-lg"
              >
                Terapkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPageContainer() {
  return (
    <div className="w-full min-h-screen bg-gray-50 pt-4 pb-12">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mb-5">
        <Suspense
          fallback={
            <div className="h-10 bg-gray-200 rounded-full animate-pulse max-w-2xl mx-auto" />
          }
        >
          <div className="max-w-2xl mx-auto">
            <SearchBar
              placeholder="Temukan barang bekas impianmu..."
              className="w-full"
            />
          </div>
        </Suspense>
      </div>

      <Suspense
        fallback={
          <div className="flex justify-center items-center min-h-[50vh]">
            <FiLoader className="animate-spin text-2xl text-teal-600" />
          </div>
        }
      >
        <SearchResults />
      </Suspense>
    </div>
  );
}
