"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { FiImage } from "react-icons/fi";

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

const ImageWithFallback = ({
  src,
  alt,
  width,
  height,
  className = "",
  priority = false,
}: ImageWithFallbackProps) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;

  useEffect(() => {
    setImgSrc(src);
    setError(false);
    setRetryCount(0);
  }, [src]);

  const handleError = () => {
    if (retryCount < maxRetries) {
      setTimeout(
        () => {
          setRetryCount((prev) => prev + 1);
          setImgSrc(src + "?retry=" + (retryCount + 1));
        },
        1000 * (retryCount + 1)
      );
    } else {
      setError(true);
    }
  };

  if (error) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 ${className}`}
        style={{ width: width || "100%", height: height || "100%" }}
      >
        <FiImage className="w-8 h-8 text-gray-400" />
      </div>
    );
  }

  return (
    <Image
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={handleError}
      priority={priority}
    />
  );
};

export default ImageWithFallback;
