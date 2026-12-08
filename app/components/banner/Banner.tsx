"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface BannerItem {
  id: string;
  imageUrl: string;
  linkUrl?: string;
  title?: string;
  isActive?: boolean;
}

const SkeletonSlider = () => {
  return (
    <div className="slider-container relative w-full h-36 sm:h-64 mx-auto bg-gray-100 rounded-xl overflow-hidden">
      <div className="absolute inset-0 w-full h-full">
        <div className="relative w-full h-full overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1s_infinite] bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100"></div>
        </div>
      </div>
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
        {[...Array(4)].map((_, index) => (
          <div
            key={index}
            className="w-2 h-2 rounded-full bg-gray-200/60"
          ></div>
        ))}
      </div>
      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-full bg-gray-200/60"></div>
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-full bg-gray-200/60"></div>
    </div>
  );
};

const Banner = () => {
  const getPublic = useProfileCacheStore((s) => s.getPublic);
  const setPublic = useProfileCacheStore((s) => s.setPublic);
  const cachedBanners = getPublic<BannerItem[]>("home:banners");

  const [apiBanners, setApiBanners] = useState<BannerItem[]>(
    cachedBanners?.data ?? []
  );
  const [currentIndex, setCurrentIndex] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [loading, setLoading] = useState(!cachedBanners);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const existing = getPublic<BannerItem[]>("home:banners");
    if (existing?.isFresh) {
      setApiBanners(existing.data);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const fetchBanners = async () => {
      if (!existing) setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/banners", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(
            `Gagal mengambil data banner: ${response.statusText}`
          );
        }
        const data: BannerItem[] = await response.json();
        const validBanners = data.filter((banner) => banner.imageUrl);
        setApiBanners(validBanners);
        setPublic("home:banners", validBanners);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        console.error("Error fetching banners:", err);
        if (!existing) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchBanners();
    return () => controller.abort();
  }, [getPublic, setPublic]);

  const activeBannerItems = apiBanners.filter(
    (b) => b.isActive !== false && b.imageUrl
  );

  const extendedBannerItems: BannerItem[] =
    activeBannerItems.length > 0
      ? [
          activeBannerItems[activeBannerItems.length - 1],
          ...activeBannerItems,
          activeBannerItems[0],
        ]
      : [];

  const nextSlide = useCallback(() => {
    if (activeBannerItems.length === 0) return;
    setCurrentIndex((prevIndex) => prevIndex + 1);
  }, [activeBannerItems.length]);

  const prevSlide = () => {
    if (activeBannerItems.length === 0) return;
    setCurrentIndex((prevIndex) => prevIndex - 1);
  };

  useEffect(() => {
    if (activeBannerItems.length === 0 || loading || error) return;

    const interval = setInterval(() => {
      if (!isHovering) nextSlide();
    }, 5000);
    return () => clearInterval(interval);
  }, [nextSlide, isHovering, loading, error, activeBannerItems.length]);

  useEffect(() => {
    if (activeBannerItems.length === 0) return;

    if (currentIndex === extendedBannerItems.length - 1) {
      setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(1);
      }, 800);
    } else if (currentIndex !== 0) {
      setIsTransitioning(true);
    }
  }, [currentIndex, extendedBannerItems.length, activeBannerItems.length]);

  useEffect(() => {
    if (activeBannerItems.length === 0) return;
    if (currentIndex === 0) {
      setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(activeBannerItems.length);
      }, 800);
    } else if (currentIndex !== extendedBannerItems.length - 1) {
      setIsTransitioning(true);
    }
  }, [currentIndex, activeBannerItems.length, extendedBannerItems.length]);

  if (loading) {
    return <SkeletonSlider />;
  }

  if (error) {
    return (
      <div className="slider-container relative shadow-xl  w-250 sm:w-350 h-25 sm:h-90 bg-red-100 text-red-700 rounded-xl flex items-center justify-center overflow-hidden p-4">
        Error: {error}
      </div>
    );
  }

  if (activeBannerItems.length === 0) {
    return (
      <div className="slider-container relative shadow-md w-full h-36 sm:h-64 bg-gray-100 text-gray-500 rounded-xl flex items-center justify-center overflow-hidden p-4 text-sm">
        Tidak ada banner aktif yang tersedia.
      </div>
    );
  }

  return (
    <div
      className="slider-container relative shadow-md w-full h-36 sm:h-64 bg-white rounded-xl flex items-center justify-center overflow-hidden"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Banner Iklan"
    >
      <motion.div
        className="flex w-full h-full"
        animate={{ x: `${-100 * currentIndex}%` }}
        transition={
          isTransitioning
            ? { duration: 0.8, ease: "easeInOut" }
            : { duration: 0 }
        }
      >
        {extendedBannerItems.map((bannerItem, index) => (
          <div key={index} className="w-full h-full flex-shrink-0">
            {" "}
            {bannerItem.linkUrl ? (
              <a
                href={bannerItem.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={bannerItem.title || `Banner ${index + 1}`}
                className="block w-full h-full"
              >
                <Image
                  src={bannerItem.imageUrl}
                  width={800}
                  height={400}
                  className="w-full h-full object-cover"
                  alt={bannerItem.title || `Slide ${index}`}
                  priority={index >= 0 && index <= 2}
                />
              </a>
            ) : (
              <Image
                src={bannerItem.imageUrl}
                width={800}
                height={400}
                className="w-full h-full object-cover"
                alt={bannerItem.title || `Slide ${index}`}
                priority={index >= 0 && index <= 2}
              />
            )}
          </div>
        ))}
      </motion.div>

      <button
        className={`absolute left-2 top-1/2 transform -translate-y-1/2 bg-white p-2 sm:p-3 rounded-full shadow-md transition-all duration-300 ${
          isHovering ? "opacity-100 -translate-x-0" : "opacity-0 translate-x-10"
        } hover:bg-gray-200 disabled:opacity-50`}
        onClick={prevSlide}
        disabled={activeBannerItems.length <= 1}
        aria-label="Previous Slide"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 sm:h-5 sm:w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <button
        className={`absolute right-2 top-1/2 transform -translate-y-1/2 bg-white p-2 sm:p-3 rounded-full shadow-md transition-all duration-300 ${
          isHovering ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"
        } hover:bg-gray-200 disabled:opacity-50`}
        onClick={nextSlide}
        disabled={activeBannerItems.length <= 1}
        aria-label="Next Slide"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 sm:h-5 sm:w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>

      {activeBannerItems.length > 1 && (
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1 sm:gap-2">
          {activeBannerItems.map((_, index) => (
            <div
              key={index}
              className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all duration-300 ${
                (currentIndex - 1 + activeBannerItems.length) %
                  activeBannerItems.length ===
                index
                  ? "bg-white scale-125"
                  : "bg-gray-400"
              }`}
              aria-current={
                (currentIndex - 1 + activeBannerItems.length) %
                  activeBannerItems.length ===
                index
                  ? "true"
                  : "false"
              }
              role="tab"
              aria-label={`Go to slide ${index + 1}`}
            ></div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Banner;
