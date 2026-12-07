/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";

const formatTimeAgo = (dateString: string | Date): string => {
  if (!dateString) return "waktu tidak diketahui";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);

  if (seconds < 0 || days >= 7) {
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  if (seconds < 60) return "Baru saja";
  if (minutes < 60) return `${minutes} menit yang lalu`;
  if (hours < 24) return `${hours} jam yang lalu`;
  return `${days} hari yang lalu`;
};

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

const getCategoryDotColor = (category?: { name: string; slug?: string }) => {
  if (!category) return "bg-teal-500";
  const key = (category.slug || category.name).toLowerCase().trim();
  return CATEGORY_DOT_COLORS[key] || "bg-teal-500";
};

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  mainImageUrl: string | null;
  publishedAt: string | Date;
  category?: { name: string; slug?: string };
  location?: string;
}

export interface ArticleSectionProps {
  title: string;
  articles: ArticleItem[];
}

const ArticleSection: React.FC<ArticleSectionProps> = ({ articles }) => {
  const [currentPage, setCurrentPage] = useState(0);

  const limitedArticles = articles.slice(0, 6);
  const featuredArticle = limitedArticles[0];
  const middleRowArticles = articles.slice(1, 4); // Hanya ambil 3 artikel untuk middle row
  const rightColumnArticles = limitedArticles.slice(4, 6);

  const totalPages = Math.ceil(middleRowArticles.length / 3);

  const getCurrentMiddleRowArticles = useCallback(() => {
    const start = currentPage * 3;
    return middleRowArticles.slice(start, start + 3);
  }, [currentPage, middleRowArticles]);

  const handlePrevPage = () => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  if (!articles || articles.length === 0) {
    return null;
  }

  return (
    <div className="w-full py-6 sm:py-8 lg:py-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 lg:gap-6">
          {/* LEFT SECTION */}
          <div
            className={`w-full flex flex-col gap-4 sm:gap-5 ${
              rightColumnArticles.length > 0 ? "lg:w-[70%]" : ""
            }`}
          >
            {/* SECTION 1 - Featured Article */}
            {featuredArticle && (
              <Link
                href={`/article/${featuredArticle.slug}`}
                className="group block w-full"
              >
                <div className="bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-shadow duration-300 overflow-hidden h-auto">
                  <div className="flex flex-col md:flex-row h-full">
                    {/* IMAGE - Mobile First */}
                    <div className="w-full md:w-1/2 h-48 sm:h-56 md:h-64 lg:h-72 relative order-1 md:order-2">
                      {featuredArticle.mainImageUrl ? (
                        <Image
                          src={featuredArticle.mainImageUrl}
                          alt={featuredArticle.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          priority
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500 text-sm">
                            Gambar tidak tersedia
                          </span>
                        </div>
                      )}
                    </div>

                    {/* CONTENT */}
                    <div className="w-full md:w-1/2 p-4 sm:p-5 lg:p-6 flex flex-col justify-center order-2 md:order-1">
                      {featuredArticle.category && (
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-2">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${getCategoryDotColor(featuredArticle.category)}`}
                          />
                          <span className="truncate">
                            {featuredArticle.category.name}
                          </span>
                        </div>
                      )}
                      <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-2 sm:mb-3 group-hover:text-teal-700 leading-tight line-clamp-3">
                        {featuredArticle.title}
                      </h2>
                      {featuredArticle.excerpt && (
                        <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3">
                          {featuredArticle.excerpt}
                        </p>
                      )}
                      <div className="flex flex-col sm:flex-row sm:items-center text-xs sm:text-sm text-gray-500 mt-auto gap-1 sm:gap-0">
                        <p className="sm:pr-2 whitespace-nowrap shrink-0">
                          {formatTimeAgo(featuredArticle.publishedAt)}
                        </p>
                        {featuredArticle.location && (
                          <p className="sm:pl-2 sm:border-l sm:border-gray-300 truncate min-w-0">
                            {featuredArticle.location}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* SECTION 2 - 3 Small Articles Row */}
            <div className="relative">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {getCurrentMiddleRowArticles().map((article) => (
                  <Link
                    key={article.id}
                    href={`/article/${article.slug}`}
                    className="group block"
                  >
                    <div className="bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow duration-300 overflow-hidden h-full">
                      <div className="relative w-full h-40 sm:h-44">
                        {article.mainImageUrl ? (
                          <Image
                            src={article.mainImageUrl}
                            alt={article.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500 text-xs">
                              No Image
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-3 sm:p-4 flex flex-col min-h-[8rem]">
                        {article.category && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-500 mb-1.5">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${getCategoryDotColor(article.category)}`}
                            />
                            <span className="truncate">
                              {article.category.name}
                            </span>
                          </div>
                        )}
                        <h3 className="text-sm sm:text-base font-bold group-hover:text-teal-700 line-clamp-2 leading-snug mb-2 flex-grow">
                          {article.title}
                        </h3>
                        <div className="flex items-center text-xs text-gray-500 mt-auto">
                          <p className="pr-2 whitespace-nowrap shrink-0">
                            {formatTimeAgo(article.publishedAt)}
                          </p>
                          {article.location && (
                            <p className="pl-2 truncate min-w-0 border-l border-gray-300">
                              {article.location}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Navigation Buttons - Hidden on mobile, show on larger screens */}
              {totalPages > 1 && (
                <div className="hidden lg:block">
                  <button
                    onClick={handlePrevPage}
                    className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition-colors z-10 border border-gray-200"
                    aria-label="Previous articles"
                  >
                    <FontAwesomeIcon
                      icon={faArrowLeft}
                      className="w-4 h-4 text-gray-700"
                    />
                  </button>
                  <button
                    onClick={handleNextPage}
                    className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition-colors z-10 border border-gray-200"
                    aria-label="Next articles"
                  >
                    <FontAwesomeIcon
                      icon={faArrowRight}
                      className="w-4 h-4 text-gray-700"
                    />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SECTION */}
          {rightColumnArticles.length > 0 && (
            <div className="w-full lg:w-[30%] flex flex-col gap-3 sm:gap-4">
              {rightColumnArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/article/${article.slug}`}
                  className="group block"
                >
                  <div className="bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                    <div className="relative w-full h-40 sm:h-44 lg:h-48">
                      {article.mainImageUrl ? (
                        <Image
                          src={article.mainImageUrl}
                          alt={article.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 1024px) 100vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500 text-sm">
                            Gambar tidak tersedia
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-3 sm:p-4">
                      {article.category && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-500 mb-1.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${getCategoryDotColor(article.category)}`}
                          />
                          <span className="truncate">
                            {article.category.name}
                          </span>
                        </div>
                      )}
                      <h3 className="text-sm sm:text-base lg:text-lg font-bold group-hover:text-teal-700 line-clamp-2 leading-snug mb-2">
                        {article.title}
                      </h3>
                      <div className="flex items-center text-xs text-gray-500">
                        <p className="pr-2 whitespace-nowrap shrink-0">
                          {formatTimeAgo(article.publishedAt)}
                        </p>
                        {article.location && (
                          <p className="pl-2 border-l border-gray-300 truncate min-w-0">
                            {article.location}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArticleSection;
