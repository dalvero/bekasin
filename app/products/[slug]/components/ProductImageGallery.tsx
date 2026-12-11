"use client";

import Image from "next/image";
import { useState } from "react";

interface ImageItem {
  id: string;
  url: string;
}

interface ProductImageGalleryProps {
  images: ImageItem[];
  productName: string;
  selectedImage: string;
  onSelectImage: (url: string) => void;
  className?: string;
}

const ProductImageGallery = ({
  images,
  productName,
  selectedImage,
  onSelectImage,
  className = "",
}: ProductImageGalleryProps) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupImageIndex, setPopupImageIndex] = useState(0);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const openPopup = () => {
    const currentIndex = images.findIndex((img) => img.url === selectedImage);
    setPopupImageIndex(currentIndex >= 0 ? currentIndex : 0);
    setIsPopupOpen(true);
  };

  const closePopup = () => {
    setIsPopupOpen(false);
  };

  const nextImage = () => {
    setPopupImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setPopupImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closePopup();
    }
  };

  if (!images || images.length === 0) {
    // Fallback jika tidak ada gambar (meskipun API seharusnya mengirim placeholder)
    return (
      <div className={`w-full ${className}`}>
        <div className="aspect-square w-full bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl text-gray-300 mb-2">📷</div>
            <p className="text-gray-500 text-sm">Tidak ada gambar</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`w-full space-y-3 sm:space-y-4 ${className}`}>
        {/* Gambar Utama dengan Hover Zoom mengikuti kursor */}
        <div className="relative w-full">
          <div
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            onMouseMove={handleMouseMove}
            onClick={openPopup}
            className="relative aspect-square w-full bg-gray-50 rounded-lg sm:rounded-xl overflow-hidden shadow-sm cursor-zoom-in"
          >
            <Image
              src={selectedImage}
              alt={productName}
              fill
              className="object-cover transition-transform duration-150 ease-out will-change-transform"
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: isZooming ? "scale(2)" : "scale(1)",
              }}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority
            />
          </div>
        </div>

        {/* Thumbnail - Ringkas dan responsif */}
        {images.length > 1 && (
          <div className="flex p-2 gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {images.map((img, index) => (
              <button
                key={img.id}
                onClick={() => onSelectImage(img.url)}
                aria-label={`Lihat gambar ${index + 1}`}
                className={`flex-shrink-0 relative rounded-md sm:rounded-lg overflow-hidden transition-all duration-200
                  w-14 h-14 sm:w-15 sm:h-15 md:w-16 md:h-16 lg:w-20 lg:h-20
                  ${
                    selectedImage === img.url
                      ? "ring-2 ring-teal-500 ring-offset-2 shadow-lg scale-101"
                      : "hover:ring-2 hover:ring-gray-300 hover:ring-offset-1 hover:scale-101 shadow-sm"
                  }`}
              >
                <Image
                  src={img.url}
                  alt={`${productName} - gambar ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 64px, (max-width: 1024px) 72px, 96px"
                />

                {/* Overlay untuk selected state */}
                {selectedImage === img.url && (
                  <div className="absolute inset-0 bg-teal-500/10 flex items-center justify-center">
                    <div className="w-6 h-6 bg-teal-500 rounded-full flex items-center justify-center">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modal Popup */}
      {isPopupOpen && (
        <div
          className="fixed inset-0 bg-black/40 bg-opacity-80 flex items-center justify-center z-50 p-4"
          onClick={handleBackdropClick}
        >
          <div className="relative max-w-4xl max-h-full w-full h-full flex items-center justify-center">
            {/* Tombol Tutup */}
            <button
              onClick={closePopup}
              className="absolute top-4 right-4 z-10 w-8 h-8 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center text-black transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Tombol Sebelumnya */}
            {images.length > 1 && (
              <button
                onClick={prevImage}
                className="absolute left-4 z-10 w-10 h-10 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center text-black transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
            )}

            {/* Gambar */}
            <div className="relative w-full h-full max-w-3xl max-h-[80vh]">
              <Image
                src={images[popupImageIndex].url}
                alt={`${productName} - gambar ${popupImageIndex + 1}`}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 80vw"
              />
            </div>

            {/* Tombol Berikutnya */}
            {images.length > 1 && (
              <button
                onClick={nextImage}
                className="absolute right-4 z-10 w-10 h-10 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center text-black transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ProductImageGallery;
