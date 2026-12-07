// app/article/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiLoader,
  FiInbox,
  FiAlertTriangle,
  FiMapPin,
  FiImage,
  FiRefreshCw,
} from "react-icons/fi";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { ApiArticleItem, ApiCategory, ApiArticleTag } from "@/types";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface ArticlesPageCache {
  articles: ApiArticleItem[];
  categories: ApiCategory[];
}

const CATEGORY_DOT_COLORS: Record<string, string> = {
  "edukasi-3r": "bg-green-500",
  "edukasi 3r": "bg-green-500",
  "inovasi-pengolahan-sampah": "bg-blue-500",
  "inovasi pengolahan sampah": "bg-blue-500",
  "wawasan-lingkungan": "bg-orange-500",
  "wawasan lingkungan": "bg-orange-500",
  "tips-barang-bekas": "bg-teal-500",
  "tips barang bekas": "bg-teal-500",
};

const getCategoryDotColor = (category?: { name: string; slug?: string } | null) => {
  if (!category) return "bg-teal-500";
  const key = (category.slug || category.name).toLowerCase().trim();
  return CATEGORY_DOT_COLORS[key] || "bg-teal-500";
};
const formatTimeAgo = (
  dateString: string | Date | null | undefined
): string => {
  if (!dateString) return "Tanggal tidak diketahui";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Format tanggal tidak valid";

  const now = new Date();
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);
  const months = Math.round(days / 30);
  const years = Math.round(days / 365);

  if (seconds < 0 || days >= 7) {
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  if (seconds < 60) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  if (hours < 24) return `${hours} jam lalu`;
  return `${days} hari lalu`;
};

interface ArticleCardProps {
  article: ApiArticleItem;
  priorityImage?: boolean;
}

const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  priorityImage = false,
}) => (
  <Link
    href={`/article/${article.slug}`}
    className="group flex flex-col bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl transition-all duration-300 ease-in-out h-full"
  >
    <div className="relative w-full h-40 bg-gray-100">
      {" "}
      {/* Latar jika gambar lambat */}
      {article.mainImageUrl ? (
        <Image
          src={article.mainImageUrl}
          alt={article.title || "Gambar artikel"}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-101"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priorityImage}
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "/images/placeholder-article.png";
          }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-400">
          <FiImage size={48} />
        </div>
      )}
    </div>
    <div className="p-3.5 flex flex-col flex-grow">
      {article.category && (
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-500 mb-1.5">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${getCategoryDotColor(article.category)}`}
          />
          <span className="truncate">{article.category.name}</span>
        </div>
      )}
      <h3 className="text-sm sm:text-base font-bold text-gray-800 mb-1.5 group-hover:text-teal-700 transition-colors line-clamp-2 leading-snug min-h-[2.5em]">
        {article.title}
      </h3>
      {article.excerpt && (
        <p className="text-xs sm:text-sm text-gray-600 mb-2.5 line-clamp-3 flex-grow">
          {article.excerpt}
        </p>
      )}
      <div className="mt-auto pt-3 border-t border-gray-100 text-xs text-gray-500 space-y-2">
        <div className="flex items-center justify-between">
          <span>{formatTimeAgo(article.publishedAt)}</span>
          {article.authorName && (
            <span className="italic truncate max-w-[50%]">
              Oleh: {article.authorName}
            </span>
          )}
        </div>
        {article.location && (
          <div className="flex items-center text-gray-500">
            <FiMapPin size={12} className="mr-1.5 flex-shrink-0" />{" "}
            <span className="truncate">{article.location}</span>
          </div>
        )}
        {article.tags && article.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {article.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.slug}
                className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-[10px] font-medium hover:bg-gray-200"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  </Link>
);

interface ArticleSectionProps {
  title: string;
  articles: ApiArticleItem[];
  titleColor?: string;
  className?: string;
  priorityImagesCount?: number;
}
const ArticleSection: React.FC<ArticleSectionProps> = ({
  title,
  articles,
  titleColor = "text-gray-800",
  className = "",
  priorityImagesCount = 0,
}) => {
  if (!articles || articles.length === 0) return null;
  return (
    <section className={`w-full ${className}`}>
      <h2
        className={`text-2xl sm:text-3xl font-extrabold mb-5 sm:mb-6 uppercase tracking-wide ${titleColor}`}
      >
        {title}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {articles.map((article, index) => (
          <ArticleCard
            key={article.id}
            article={article}
            priorityImage={index < priorityImagesCount}
          />
        ))}
      </div>
    </section>
  );
};

export default function ArticleListPage() {
  const getPublic = useProfileCacheStore((s) => s.getPublic);
  const setPublic = useProfileCacheStore((s) => s.setPublic);
  const cached = getPublic<ArticlesPageCache>("articles:list");

  const [allArticles, setAllArticles] = useState<ApiArticleItem[]>(
    cached?.data.articles ?? []
  );
  const [featuredArticles, setFeaturedArticles] = useState<ApiArticleItem[]>(
    cached?.data.articles.slice(0, 3) ?? []
  );
  const [displayArticles, setDisplayArticles] = useState<ApiArticleItem[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>(
    cached?.data.categories ?? []
  );
  const [isLoading, setIsLoading] = useState<boolean>(!cached);
  const [error, setError] = useState<string | null>(null);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>("all");

  const fetchData = useCallback(
    async (force = false, signal?: AbortSignal) => {
      const existing = getPublic<ArticlesPageCache>("articles:list");
      if (!force && existing?.isFresh) {
        setAllArticles(existing.data.articles);
        setFeaturedArticles(existing.data.articles.slice(0, 3));
        setCategories(existing.data.categories);
        setIsLoading(false);
        return;
      }

      if (!existing) setIsLoading(true);
      setError(null);
      try {
        const [articlesRes, categoriesRes] = await Promise.all([
          fetch("/api/articles?limit=50", { signal }),
          fetch("/api/categories", { signal }),
        ]);

        if (!articlesRes.ok) {
          const errData = await articlesRes.json().catch(() => ({}));
          throw new Error(
            errData.error || `Gagal mengambil artikel (${articlesRes.status})`
          );
        }
        if (!categoriesRes.ok) {
          const errData = await categoriesRes.json().catch(() => ({}));
          throw new Error(
            errData.error ||
              `Gagal mengambil kategori (${categoriesRes.status})`
          );
        }

        const articlesData: ApiArticleItem[] = (await articlesRes.json()) || [];
        const categoriesData: ApiCategory[] = (await categoriesRes.json()) || [];
        const nextCategories: ApiCategory[] = [
          { id: "all-cat", name: "Semua Kategori", slug: "all" },
          ...categoriesData,
        ];

        setAllArticles(articlesData);
        setFeaturedArticles(articlesData.slice(0, 3));
        setCategories(nextCategories);
        setPublic<ArticlesPageCache>("articles:list", {
          articles: articlesData,
          categories: nextCategories,
        });
      } catch (err: unknown) {
        if ((err as Error)?.name === "AbortError") return;
        const anError = err as Error;
        console.error("Error fetching data for ArticleListPage:", anError);
        if (!existing) {
          setError(
            anError.message || "Terjadi kesalahan saat memuat data artikel."
          );
        }
      } finally {
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [getPublic, setPublic]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchData(false, controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  useEffect(() => {
    if (activeCategorySlug === "all") {
      setDisplayArticles(allArticles);
    } else {
      setDisplayArticles(
        allArticles.filter(
          (article) => article.category?.slug === activeCategorySlug
        )
      );
    }
  }, [allArticles, activeCategorySlug]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex w-full justify-center items-center bg-gray-50 p-4 pt-24">
        <div className="text-center">
          <FiLoader className="animate-spin text-5xl text-teal-600 mx-auto" />
          <p className="mt-3 text-lg text-gray-600">Memuat Artikel...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen w-full flex flex-col justify-center items-center text-center px-6 py-10 bg-red-50 pt-24">
        <FiAlertTriangle className="text-6xl text-red-500 mb-4" />
        <h2 className="text-2xl font-semibold text-red-700 mb-2">
          Oops! Ada Masalah
        </h2>
        <p className="text-red-600 max-w-md mb-6">{error}</p>
        <button
          onClick={() => fetchData(true)}
          className="cursor-pointer px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-md flex items-center"
        >
          <FiRefreshCw className="mr-2" /> Coba Lagi
        </button>
      </div>
    );
  }

  const heroArticle = featuredArticles[0];

  return (
    <main className="w-full min-h-screen bg-slate-50 text-gray-800">
      {/* Hero Section */}
      {heroArticle && (
        <div className="relative w-full h-[46vh] sm:h-[54vh] group overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src={heroArticle.mainImageUrl || "/images/placeholder-hero.jpg"}
              alt={heroArticle.title || "Artikel Unggulan"}
              fill
              className="object-cover brightness-[0.5] group-hover:brightness-[0.6] transition-all duration-500 ease-in-out"
              priority
              quality={80}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/images/placeholder-hero.jpg";
              }}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-8">
            <div className="w-full max-w-[960px] mx-auto text-white">
              {heroArticle.category && (
                <Link
                  href={`/article?category=${heroArticle.category.slug}`}
                  className="text-xs font-semibold bg-teal-500 text-white px-2.5 py-1 rounded-full hover:bg-teal-400 transition-colors inline-block mb-2.5 shadow"
                >
                  {heroArticle.category.name}
                </Link>
              )}
              <Link href={`/article/${heroArticle.slug}`} className="block">
                <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold mb-2.5 leading-tight hover:text-teal-200 transition-colors drop-shadow-md">
                  {heroArticle.title}
                </h1>
                {heroArticle.excerpt && (
                  <p className="text-xs sm:text-sm text-gray-200 mb-3 max-w-2xl line-clamp-2 sm:line-clamp-3 drop-shadow-sm">
                    {heroArticle.excerpt}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-gray-300">
                  <p>{formatTimeAgo(heroArticle.publishedAt)}</p>
                  {heroArticle.authorName && (
                    <p className="font-medium flex items-center">
                      <span className="mr-3 opacity-80 hidden sm:inline">
                        •
                      </span>
                      Oleh {heroArticle.authorName}
                    </p>
                  )}
                  {heroArticle.location && (
                    <p className="flex items-center">
                      <span className="mr-3 opacity-80 hidden sm:inline">
                        •
                      </span>
                      <FiMapPin size={12} className="mr-1 opacity-80" />
                      {heroArticle.location}
                    </p>
                  )}
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Konten Utama */}
      <div className="w-full max-w-[960px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {categories.length > 1 && (
          <div className="mb-6 border-b border-gray-200">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-2">
              {categories.map((category) => {
                const isActive = activeCategorySlug === category.slug;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategorySlug(category.slug)}
                    className={`cursor-pointer focus:outline-none inline-flex items-center gap-1.5 pb-2.5 -mb-px text-xs sm:text-sm transition-colors border-b-2 ${
                      isActive
                        ? "border-teal-600 text-teal-700 font-semibold"
                        : "border-transparent text-gray-500 hover:text-gray-800 font-medium"
                    }`}
                  >
                    {category.slug !== "all" && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${getCategoryDotColor(category)}`}
                      />
                    )}
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Wrapper untuk semua artikel di bawah kategori */}
        <div className="space-y-8 sm:space-y-10">
          {activeCategorySlug === "all" && allArticles.length > 3 && (
            <ArticleSection
              title="Artikel Pilihan Lainnya"
              articles={featuredArticles.slice(1)}
              titleColor="text-teal-700"
              priorityImagesCount={2}
            />
          )}

          {/* Grid Artikel Terbaru/Hasil Filter */}
          <section>
            <h2 className="text-lg sm:text-xl font-extrabold mb-4 uppercase tracking-wide text-gray-800">
              {activeCategorySlug === "all"
                ? "Semua Artikel"
                : `${
                    categories.find((c) => c.slug === activeCategorySlug)
                      ?.name || activeCategorySlug
                  }`}
            </h2>
            {isLoading && displayArticles.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {Array(6)
                  .fill(0)
                  .map((_, i) => (
                    <div
                      key={i}
                      className="h-80 bg-gray-200 rounded-lg animate-pulse"
                    ></div>
                  ))}
              </div>
            ) : displayArticles.length === 0 ? (
              <div className="text-center py-16 px-4 text-gray-500 bg-white rounded-lg shadow-sm">
                <FiInbox className="mx-auto text-5xl text-gray-300 mb-4" />
                <p className="text-base sm:text-lg">
                  Belum ada artikel untuk ditampilkan di sini.
                </p>
                {activeCategorySlug !== "all" && (
                  <p className="text-sm mt-1">Coba lihat kategori lainnya.</p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {displayArticles.map((article, index) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    priorityImage={index < 3 && activeCategorySlug === "all"}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
