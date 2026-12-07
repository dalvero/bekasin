/* eslint-disable @next/next/no-img-element */
// app/mystore/reviews/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  FiStar,
  FiFilter,
  FiMessageSquare,
  FiAlertCircle,
  FiSearch,
} from "react-icons/fi";

interface Review {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  images?: string[];
  response?: string;
  createdAt: string;
  updatedAt: string;
}

interface ReviewsStats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: {
    [key: number]: number;
  };
  responseRate: number;
}

export default function ReviewsPage() {
  const { status } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewsStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<{
    rating: number | null;
    hasResponse: boolean | null;
    search: string;
  }>({
    rating: null,
    hasResponse: null,
    search: "",
  });

  useEffect(() => {
    const fetchReviews = async () => {
      if (status !== "authenticated") return;

      try {
        const queryParams = new URLSearchParams();
        if (filter.rating)
          queryParams.append("rating", filter.rating.toString());
        if (filter.hasResponse !== null)
          queryParams.append("hasResponse", filter.hasResponse.toString());
        if (filter.search) queryParams.append("search", filter.search);

        const [reviewsRes, statsRes] = await Promise.all([
          fetch(`/api/mystore/reviews?${queryParams.toString()}`),
          fetch("/api/mystore/reviews/stats"),
        ]);

        if (!reviewsRes.ok || !statsRes.ok) {
          throw new Error("Failed to fetch reviews data");
        }

        const [reviewsData, statsData] = await Promise.all([
          reviewsRes.json(),
          statsRes.json(),
        ]);

        setReviews(reviewsData.reviews);
        setStats(statsData);
      } catch (err) {
        console.error("Error fetching reviews:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, [status, filter]);

  const handleResponseSubmit = async (reviewId: string, response: string) => {
    try {
      const res = await fetch(`/api/mystore/reviews/${reviewId}/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ response }),
      });

      if (!res.ok) throw new Error("Failed to submit response");

      // Update the reviews list with the new response
      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.id === reviewId ? { ...review, response } : review
        )
      );
    } catch (err) {
      console.error("Error submitting response:", err);
    }
  };

  if (status === "unauthenticated") {
    return (
      <div className="text-center py-12 px-4">
        <FiAlertCircle className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">
          Akses Terbatas
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Anda harus login sebagai penjual untuk mengakses halaman ini.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4 p-4">
        <div className="h-24 bg-gray-200 rounded-lg"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4  w-full mx-auto">
      {/* Header dan Filter */}
      <div className="space-y-4">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
          Ulasan Produk
        </h1>

        {/* Filter Section */}
        <div className="space-y-3">
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cari ulasan..."
              value={filter.search}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, search: e.target.value }))
              }
              className="w-full pl-10 pr-4 py-2 border border-gray-300 bg-white rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          {/* Filter Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={filter.rating?.toString() || ""}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  rating: e.target.value ? Number(e.target.value) : null,
                }))
              }
              className="w-full px-3 py-2 text-sm border bg-white border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Semua Rating</option>
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} Bintang
                </option>
              ))}
            </select>

            <select
              value={
                filter.hasResponse === null
                  ? ""
                  : filter.hasResponse
                    ? "true"
                    : "false"
              }
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  hasResponse:
                    e.target.value === ""
                      ? null
                      : e.target.value === "true"
                        ? true
                        : false,
                }))
              }
              className="w-full px-3 py-2 text-sm border bg-white border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Status Respon</option>
              <option value="true">Sudah Direspon</option>
              <option value="false">Belum Direspon</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistik Ulasan */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-center">
              <div className="p-2 bg-yellow-100 rounded-lg mx-auto w-fit mb-2">
                <FiStar className="h-5 w-5 text-yellow-600" />
              </div>
              <p className="text-xs font-medium text-gray-600 mb-1">
                Rating Rata-rata
              </p>
              <h3 className="text-lg font-semibold text-gray-900">
                {(stats.averageRating || 0).toFixed(1)}
              </h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-center">
              <div className="p-2 bg-blue-100 rounded-lg mx-auto w-fit mb-2">
                <FiMessageSquare className="h-5 w-5 text-blue-600" />
              </div>
              <p className="text-xs font-medium text-gray-600 mb-1">
                Total Ulasan
              </p>
              <h3 className="text-lg font-semibold text-gray-900">
                {stats.totalReviews}
              </h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-center">
              <div className="p-2 bg-green-100 rounded-lg mx-auto w-fit mb-2">
                <FiFilter className="h-5 w-5 text-green-600" />
              </div>
              <p className="text-xs font-medium text-gray-600 mb-1">
                Tingkat Respon
              </p>
              <h3 className="text-lg font-semibold text-gray-900">
                {Math.round(stats.responseRate * 100)}%
              </h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 col-span-2 lg:col-span-1">
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-600 text-center mb-3">
                Distribusi Rating
              </p>
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center gap-2">
                  <div className="text-xs text-gray-600 w-4">{rating}★</div>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 rounded-full"
                      style={{
                        width: `${
                          ((stats.ratingDistribution?.[rating] || 0) /
                            stats.totalReviews) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-600 w-4 text-right">
                    {stats.ratingDistribution?.[rating] || 0}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Daftar Ulasan */}
      <div className="space-y-4">
        {(reviews || []).length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <FiMessageSquare className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              Belum Ada Ulasan
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Belum ada ulasan yang diterima untuk produk Anda.
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white p-4 rounded-lg shadow-sm border border-gray-200"
            >
              <div className="space-y-4">
                {/* Header dengan Product Image dan Info */}
                <div className="flex gap-3">
                  <img
                    src={review.productImage}
                    alt={review.productName}
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {review.productName}
                    </h4>
                    <p className="text-sm text-gray-500 truncate">
                      {review.customerName}
                    </p>
                    <div className="flex items-center mt-1 flex-wrap gap-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <FiStar
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(review.createdAt).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Comment */}
                <div className="text-sm text-gray-600 leading-relaxed">
                  {review.comment}
                </div>

                {/* Review Images */}
                {review.images && review.images.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {review.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`Review image ${index + 1}`}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg flex-shrink-0"
                      />
                    ))}
                  </div>
                )}

                {/* Response Section */}
                {review.response ? (
                  <div className="pl-3 border-l-4 border-gray-200 bg-gray-50 p-3 rounded-r-lg">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      Respon Penjual:
                    </p>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {review.response}
                    </p>
                  </div>
                ) : (
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        const response = prompt("Masukkan respon Anda:");
                        if (response) handleResponseSubmit(review.id, response);
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <FiMessageSquare className="mr-2 h-4 w-4" />
                      Balas Ulasan
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
