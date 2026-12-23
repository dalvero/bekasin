// app/products/[slug]/components/ProductReviewsSection.tsx
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { FaStar } from "react-icons/fa";
import RatingStars from "@/app/components/ui/RatingStars";
import { CustomSelect } from "@/app/components/ui/CustomSelect";
import type { ProductReviewData } from "@/types";

interface ProductReviewsSectionProps {
  averageRating: number;
  reviewCount: number;
  reviewsData?: ProductReviewData[];
  productId: string;
  className?: string;
}

type SortOption = "newest" | "highest" | "lowest";

const ReviewItem = ({ review }: { review: ProductReviewData }) => (
  <div className="py-4 border-b border-gray-100 last:border-b-0">
    <div className="flex items-center gap-2 mb-1.5">
      <RatingStars rating={review.rating} starSize="text-xs" />
      <span className="text-xs text-gray-400">
        {new Date(review.createdAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </span>
    </div>

    <div className="flex items-center gap-2.5 mb-2">
      <div className="relative w-7 h-7 rounded-full bg-gray-100 overflow-hidden shrink-0">
        <Image
          src={review.user.image || "/img/profile/1.png"}
          alt={review.user.name || "Pembeli"}
          fill
          className="object-cover"
          sizes="28px"
        />
      </div>
      <p className="text-xs sm:text-sm font-semibold text-gray-800 truncate">
        {review.user.name || "Pengguna Bekasin"}
      </p>
    </div>

    {review.comment && (
      <p className="text-[13px] text-gray-700 leading-relaxed whitespace-pre-line">
        {review.comment}
      </p>
    )}

    {review.response && (
      <div className="mt-2.5 pl-3 border-l-2 border-teal-500 bg-teal-50/40 py-2 pr-3 rounded-r-lg">
        <p className="text-xs font-semibold text-teal-800 mb-0.5">
          Respon Penjual
        </p>
        <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
          {review.response}
        </p>
      </div>
    )}
  </div>
);

const ProductReviewsSection = ({
  averageRating,
  reviewCount,
  reviewsData = [],
  className = "",
}: ProductReviewsSectionProps) => {
  const [selectedRatings, setSelectedRatings] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [isRatingOpen, setIsRatingOpen] = useState(true);

  const ratingCounts = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviewsData) {
      const rounded = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[rounded] += 1;
    }
    return counts;
  }, [reviewsData]);

  const totalSamples = reviewsData.length;
  const satisfiedCount = ratingCounts[5] + ratingCounts[4];
  const satisfiedPercent =
    totalSamples > 0 ? Math.round((satisfiedCount / totalSamples) * 100) : 0;

  const filteredReviews = useMemo(() => {
    const base =
      selectedRatings.length > 0
        ? reviewsData.filter((r) =>
            selectedRatings.includes(Math.round(r.rating))
          )
        : [...reviewsData];

    if (sortBy === "highest") {
      return base.sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === "lowest") {
      return base.sort((a, b) => a.rating - b.rating);
    }
    return base.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [reviewsData, selectedRatings, sortBy]);

  const toggleRating = (star: number) => {
    setSelectedRatings((prev) =>
      prev.includes(star) ? prev.filter((s) => s !== star) : [...prev, star]
    );
  };

  const renderBarRow = (star: number) => {
    const count = ratingCounts[star] ?? 0;
    const pct = totalSamples > 0 ? Math.round((count / totalSamples) * 100) : 0;
    return (
      <div key={star} className="flex items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 w-7 shrink-0 text-gray-700 font-medium">
          <FaStar className="w-3 h-3 text-amber-400" />
          {star}
        </span>
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-600 rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="w-8 text-right text-[11px] text-gray-500">
          ({count})
        </span>
      </div>
    );
  };

  return (
    <div className={`space-y-5 ${className}`}>
      <h2 className="text-sm sm:text-base font-bold text-gray-900 uppercase tracking-wide">
        Ulasan Pembeli
      </h2>

      {/* Kartu Ringkasan Rating Horizontal (ala Tokopedia, shadow halus Bekasin) */}
      <div className="bg-white rounded-xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Skor Utama */}
          <div className="md:col-span-4 flex flex-col justify-center">
            <div className="flex items-baseline gap-1.5">
              <FaStar className="w-6 h-6 text-amber-400 self-center mr-0.5" />
              <span className="text-3xl font-bold text-gray-900">
                {averageRating.toFixed(1)}
              </span>
              <span className="text-sm text-gray-400">/ 5.0</span>
            </div>
            <p className="text-xs font-semibold text-gray-800 mt-1.5">
              {totalSamples > 0
                ? `${satisfiedPercent}% pembeli merasa puas`
                : "Belum ada penilaian"}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {reviewCount} ulasan
            </p>
          </div>

          {/* Bar Distribusi 2 Kolom (5-4-3 & 2-1) */}
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
            <div className="space-y-1.5">{[5, 4, 3].map(renderBarRow)}</div>
            <div className="space-y-1.5">{[2, 1].map(renderBarRow)}</div>
          </div>
        </div>
      </div>

      {/* Grid Filter Kiri + Daftar Ulasan Kanan */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Sidebar Filter Ulasan */}
        <aside className="md:col-span-4 lg:col-span-3 bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">
              Filter Ulasan
            </span>
            {selectedRatings.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedRatings([])}
                className="cursor-pointer text-[11px] font-semibold text-teal-600 hover:text-teal-700"
              >
                Reset
              </button>
            )}
          </div>

          <div className="px-4 py-3">
            <button
              type="button"
              onClick={() => setIsRatingOpen((prev) => !prev)}
              className="cursor-pointer w-full flex items-center justify-between text-xs font-semibold text-gray-800 mb-2.5"
            >
              <span>Rating</span>
              {isRatingOpen ? (
                <FiChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <FiChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </button>

            {isRatingOpen && (
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((star) => (
                  <label
                    key={star}
                    className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedRatings.includes(star)}
                      onChange={() => toggleRating(star)}
                      className="w-3.5 h-3.5 rounded border-gray-300 text-teal-600 focus:outline-none cursor-pointer"
                    />
                    <FaStar className="w-3.5 h-3.5 text-amber-400" />
                    <span>{star}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Daftar Ulasan */}
        <div className="md:col-span-8 lg:col-span-9">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
            <div>
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                Ulasan Pilihan
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Menampilkan {filteredReviews.length} dari {reviewCount} ulasan
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-gray-700">Urutkan</span>
              <CustomSelect
                value={sortBy}
                onChange={(val) => setSortBy(val as SortOption)}
                ariaLabel="Urutkan ulasan"
                options={[
                  { value: "newest", label: "Terbaru" },
                  { value: "highest", label: "Rating Tertinggi" },
                  { value: "lowest", label: "Rating Terendah" },
                ]}
              />
            </div>
          </div>

          {reviewsData.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-gray-600">
                Belum ada ulasan untuk produk ini.
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Ulasan pembeli akan muncul di sini setelah transaksi selesai.
              </p>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-gray-500">
                Tidak ada ulasan dengan filter rating yang dipilih.
              </p>
            </div>
          ) : (
            <div>
              {filteredReviews.map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductReviewsSection;
