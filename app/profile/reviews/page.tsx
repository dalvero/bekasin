// app/profile/reviews/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { FiStar, FiEdit3, FiMessageSquare, FiLoader } from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface Review {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  rating: number;
  comment: string;
  dateReviewed: string;
}

const StarRating = ({ rating }: { rating: number }) => (
  <div className="flex items-center gap-0.5">
    {[...Array(5)].map((_, index) => (
      <FiStar
        key={index}
        className={`h-3.5 w-3.5 ${
          index < rating ? "text-amber-400 fill-current" : "text-gray-300"
        }`}
      />
    ))}
  </div>
);

export default function MyReviewsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedReviews = getCache<Review[]>(userId, "reviews");

  const [reviews, setReviews] = useState<Review[]>(cachedReviews ?? []);
  const [isLoading, setIsLoading] = useState(!cachedReviews);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status !== "authenticated" || !userId) return;

    const existing = getCache<Review[]>(userId, "reviews");
    if (existing) {
      setReviews(existing);
      setIsLoading(false);
    }

    const controller = new AbortController();
    const fetchReviews = async () => {
      try {
        const response = await fetch("/api/profile/reviews", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Failed to fetch reviews");
        const data = await response.json();
        const nextReviews: Review[] = data.reviews || [];
        setReviews(nextReviews);
        setCache<Review[]>(userId, "reviews", nextReviews);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (!existing) {
          toast.error("Gagal memuat daftar ulasan. Silakan coba lagi.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchReviews();
    return () => controller.abort();
  }, [status, router, userId, getCache, setCache]);

  if (status === "loading" || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[45vh]">
        <FiLoader className="w-6 h-6 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-gray-100">
        <h1 className="text-lg font-bold text-gray-800 flex items-center">
          <FiMessageSquare className="mr-2 text-amber-500 w-4 h-4" />
          Ulasan Saya
        </h1>
        <p className="text-xs text-gray-500">
          Daftar ulasan produk yang pernah Anda tulis
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-10 rounded-lg border border-dashed border-gray-200">
          <FiMessageSquare className="w-9 h-9 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-xs sm:text-sm">
            Anda belum pernah memberikan ulasan.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white p-3.5 rounded-lg border border-gray-200"
            >
              <div className="flex gap-3">
                <div className="w-14 h-14 sm:w-16 sm:h-16 relative flex-shrink-0 rounded-md overflow-hidden border border-gray-100">
                  <Image
                    src={review.productImage}
                    alt={review.productName}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <Link
                      href={`/products/${review.productId}`}
                      className="text-xs sm:text-sm font-semibold text-gray-800 hover:text-teal-600 transition line-clamp-1"
                    >
                      {review.productName}
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          `/products/${review.productId}?editReview=${review.id}`
                        )
                      }
                      className="cursor-pointer text-teal-600 hover:text-teal-800 p-1 rounded hover:bg-teal-50 transition-colors flex-shrink-0"
                      title="Edit Ulasan"
                    >
                      <FiEdit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center mb-1.5">
                    <StarRating rating={review.rating} />
                    <span className="ml-1.5 text-xs text-gray-500">
                      ({review.rating}.0)
                    </span>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed mb-1.5 line-clamp-2">
                    {review.comment}
                  </p>

                  <p className="text-[11px] text-gray-400">
                    Diulas pada: {review.dateReviewed}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
