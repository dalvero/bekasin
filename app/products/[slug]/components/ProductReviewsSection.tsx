// app/products/[slug]/components/ProductReviewsSection.tsx
"use client";

import Image from "next/image";
import RatingStars from "@/app/components/ui/RatingStars"; // Pastikan path ini benar
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { ProductReviewData, ProductData } from "@/types"; // Asumsi tipe ini ada di global types

interface ProductReviewsSectionProps {
  averageRating: number;
  reviewCount: number;
  reviewsData?: ProductReviewData[]; // Daftar review yang akan ditampilkan
  productId: string; // Untuk tombol "Lihat semua ulasan" atau "Tulis Ulasan"
  // Tambahkan prop lain jika perlu, misal: onWriteReview, onSeeAllReviews
  className?: string;
}

// Komponen untuk satu item ulasan
const ReviewItem = ({ review }: { review: ProductReviewData }) => {
  return (
    <div className="pb-4 sm:pb-6 border-b border-gray-100 last:border-b-0">
      <div className="flex items-start gap-3">
        <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
          <Image
            src={review.user.image || "/images/default-avatar.png"} // Sediakan avatar default
            alt={review.user.name || "User Avatar"}
            fill
            className="object-cover"
            sizes="40px"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
            <p className="text-sm sm:text-base font-semibold text-gray-800 truncate">
              {review.user.name || "Pengguna Anonim"}
            </p>
            <p className="text-xs text-gray-500 flex-shrink-0">
              {new Date(review.createdAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="mt-1">
            <RatingStars rating={review.rating} starSize="text-sm" />
          </div>
        </div>
      </div>
      {review.comment && (
        <div className="mt-3 ml-11 sm:ml-13">
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            {review.comment}
          </p>
        </div>
      )}
      {/* Tambahkan tombol "Membantu" atau "Laporkan" jika perlu */}
    </div>
  );
};

const ProductReviewsSection = ({
  averageRating,
  reviewCount,
  reviewsData = [], // Default ke array kosong
  productId,
  className = "",
}: ProductReviewsSectionProps) => {
  // Data dummy untuk persentase bar rating (ganti dengan data asli jika ada)
  const ratingDistribution = {
    5: Math.floor(Math.random() * 60) + 20, // %
    4: Math.floor(Math.random() * 30) + 10,
    3: Math.floor(Math.random() * 10) + 5,
    2: Math.floor(Math.random() * 5) + 1,
    1: Math.floor(Math.random() * 5) + 1,
  };

  return (
    <div className={className}>
      <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">
        Ulasan Pembeli ({reviewCount})
      </h3>

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 sm:gap-8 mb-6 sm:mb-8">
        {/* Kolom Ringkasan Rating */}
        <div className="lg:col-span-4 p-4 sm:p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-blue-100">
          <div className="flex flex-col sm:flex-row lg:flex-col items-center sm:items-start lg:items-center text-center sm:text-left lg:text-center mb-4 sm:mb-6">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-0 lg:mb-2">
              <span className="text-3xl sm:text-4xl font-bold text-gray-800">
                {averageRating.toFixed(1)}
              </span>
              <div className="flex flex-col">
                <RatingStars
                  rating={averageRating}
                  starSize="text-lg sm:text-xl"
                />
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  dari {reviewCount} ulasan
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 sm:space-y-3">
            {[5, 4, 3, 2, 1].map((stars) => (
              <div key={stars} className="flex items-center gap-2 sm:gap-3">
                <span className="w-4 sm:w-6 text-xs sm:text-sm text-gray-600 text-right">
                  {stars}
                </span>
                <RatingStars rating={stars} starSize="text-xs" />
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${
                        ratingDistribution[
                          stars as keyof typeof ratingDistribution
                        ]
                      }%`,
                    }} // Ambil dari data
                  />
                </div>
                <span className="w-6 sm:w-8 text-xs text-gray-500 text-right">
                  {ratingDistribution[stars as keyof typeof ratingDistribution]}
                  %
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Kolom Daftar Ulasan */}
        <div className="lg:col-span-8">
          {/* Filter Ulasan (Opsional) */}
          {/* <div className="flex flex-wrap gap-2 mb-4 sm:mb-6">
            {["Semua", "Dengan Foto", "5 Bintang"].map((filter) => (
              <button
                key={filter}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm transition-colors ${
                  filter === "Semua" // Ganti dengan state filter aktif
                    ? "bg-blue-100 text-blue-600 font-medium"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {filter}
              </button>
            ))}
          </div> */}

          {reviewsData.length > 0 ? (
            <div className="space-y-4 sm:space-y-6">
              {reviewsData.map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12 bg-gray-50 rounded-lg">
              <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">📝</div>
              <p className="text-sm sm:text-base text-gray-500 mb-2">
                Belum ada ulasan untuk produk ini
              </p>
              <p className="text-xs sm:text-sm text-gray-400">
                Jadilah yang pertama memberikan ulasan!
              </p>
            </div>
          )}

          {reviewCount > reviewsData.length && (
            <button
              onClick={() =>
                alert(
                  `Lihat semua ${reviewCount} ulasan untuk produk ${productId} (implementasi)`
                )
              }
              className="w-full mt-6 sm:mt-8 py-3 sm:py-3.5 border-2 border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 active:bg-blue-100 transition-colors text-sm sm:text-base font-medium shadow-sm"
            >
              Lihat Semua Ulasan ({reviewCount})
            </button>
          )}

          {/* Tombol Tulis Ulasan (jika user sudah beli & belum ulas) */}
          {/* <button
            onClick={() => alert(`Tulis ulasan untuk produk ${productId} (implementasi)`)}
            className="w-full mt-3 sm:mt-4 py-3 sm:py-3.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 active:from-green-700 active:to-green-800 transition-all text-sm sm:text-base font-medium shadow-sm"
           >
            ✍️ Tulis Ulasan Anda
           </button> */}
        </div>
      </div>
    </div>
  );
};

export default ProductReviewsSection;
