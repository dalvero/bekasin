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
import { CustomSelect } from "@/app/components/ui/CustomSelect";

import type { SellerReview as Review } from "@/types/product";
import { showToast } from "@/app/components/CustomToast";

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
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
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
          queryParams.append("responded", filter.hasResponse.toString());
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

        setReviews(reviewsData.data?.reviews || reviewsData.reviews || []);
        if (statsData.data?.overview) {
          setStats({
            totalReviews: statsData.data.overview.totalReviews || 0,
            averageRating: statsData.data.overview.averageRating || 0,
            responseRate: statsData.data.overview.responseRate || 0,
            ratingDistribution: statsData.data.ratingDistribution || {},
          });
        } else {
          setStats(statsData);
        }
      } catch (err) {
        console.error("Error fetching reviews:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, [status, filter]);

  const handleResponseSubmit = async (reviewId: string) => {
    const response = replyText.trim();
    if (!response) {
      showToast("Balasan tidak boleh kosong.", "error");
      return;
    }
    setIsSubmittingReply(true);
    try {
      const res = await fetch(`/api/mystore/reviews/${reviewId}/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ response }),
      });

      if (!res.ok) throw new Error("Failed to submit response");

      // Perbarui daftar ulasan dengan respon baru
      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.id === reviewId ? { ...review, response } : review
        )
      );
      setReplyingId(null);
      setReplyText("");
      showToast("Balasan berhasil dikirim!", "success");
    } catch (err) {
      console.error("Error submitting response:", err);
      showToast("Gagal mengirim balasan.", "error");
    } finally {
      setIsSubmittingReply(false);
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
        <h1 className="text-lg sm:text-xl font-bold text-gray-900">
          Ulasan Produk
        </h1>

        {/* Bagian Filter */}
        <div className="space-y-3">
          {/* Kolom Pencarian */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cari ulasan..."
              value={filter.search}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, search: e.target.value }))
              }
              className="w-full pl-10 pr-4 py-2 border border-gray-300 bg-white rounded-md focus:outline-none focus:border-teal-600 text-sm"
            />
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          {/* Dropdown Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CustomSelect
              value={filter.rating?.toString() || ""}
              onChange={(val) =>
                setFilter((prev) => ({
                  ...prev,
                  rating: val ? Number(val) : null,
                }))
              }
              ariaLabel="Filter rating ulasan"
              align="left"
              className="w-full"
              options={[
                { value: "", label: "Semua Rating" },
                ...[5, 4, 3, 2, 1].map((rating) => ({
                  value: String(rating),
                  label: `${rating} Bintang`,
                })),
              ]}
            />

            <CustomSelect
              value={
                filter.hasResponse === null
                  ? ""
                  : filter.hasResponse
                    ? "true"
                    : "false"
              }
              onChange={(val) =>
                setFilter((prev) => ({
                  ...prev,
                  hasResponse: val === "" ? null : val === "true",
                }))
              }
              ariaLabel="Filter status respon ulasan"
              align="left"
              className="w-full"
              options={[
                { value: "", label: "Status Respon" },
                { value: "true", label: "Sudah Direspon" },
                { value: "false", label: "Belum Direspon" },
              ]}
            />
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
                {Math.round(stats.responseRate)}%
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

                {/* Komentar */}
                <div className="text-sm text-gray-600 leading-relaxed">
                  {review.comment}
                </div>

                {/* Foto Ulasan */}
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

                {/* Bagian Respon */}
                {review.response ? (
                  <div className="pl-3 border-l-4 border-teal-500 bg-teal-50/50 p-3 rounded-r-lg">
                    <p className="text-xs font-semibold text-teal-800 mb-1">
                      Respon Penjual:
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {review.response}
                    </p>
                  </div>
                ) : replyingId === review.id ? (
                  <div className="pt-2 space-y-2 border-t border-gray-100">
                    <textarea
                      rows={3}
                      maxLength={1000}
                      autoFocus
                      value={replyText}
                      onChange={(e) => {
                        setReplyText(e.target.value);
                        e.target.style.height = "auto";
                        e.target.style.height = `${e.target.scrollHeight}px`;
                      }}
                      placeholder="Tulis balasan untuk ulasan ini..."
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-600 resize-none overflow-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingId(null);
                          setReplyText("");
                        }}
                        className="px-3.5 py-1.5 text-xs font-medium border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        disabled={isSubmittingReply || !replyText.trim()}
                        onClick={() => handleResponseSubmit(review.id)}
                        className="px-3.5 py-1.5 text-xs font-medium bg-teal-600 hover:bg-teal-700 text-white rounded-lg disabled:opacity-60"
                      >
                        {isSubmittingReply ? "Mengirim..." : "Kirim Balasan"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingId(review.id);
                        setReplyText("");
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:border-teal-600 hover:text-teal-700 transition-colors"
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
