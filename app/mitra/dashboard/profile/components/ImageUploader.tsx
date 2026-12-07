"use client";

import { useState } from "react";
import { FiUpload, FiX, FiLoader } from "react-icons/fi";
import Image from "next/image";
import { toast } from "react-hot-toast";

interface ImageUploaderProps {
  currentImage: string | null;
  onImageUploaded: (url: string) => void;
}

export default function ImageUploader({
  currentImage,
  onImageUploaded,
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await handleFileUpload(e.target.files[0]);
    }
  };

  const handleFileUpload = async (file: File) => {
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      toast.error(
        "Format file tidak didukung. Gunakan JPEG, PNG, WebP, atau GIF"
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file terlalu besar. Maksimal 5MB");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `/api/upload?folder=partners/profiles&filename=${encodeURIComponent(file.name)}`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "failed to upload image");
      }

      const data = await response.json();
      onImageUploaded(data.url);
      toast.success("Gambar berhasil diunggah");
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error(
        error instanceof Error ? error.message : "Gagal mengunggah gambar"
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div
      className={`relative border-2 border-dashed rounded-lg p-3 sm:p-4 text-center ${
        dragActive
          ? "border-teal-500 bg-teal-50"
          : "border-gray-300 hover:border-teal-500"
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      {currentImage ? (
        <div className="relative w-full h-32 sm:h-48">
          <Image
            src={currentImage}
            alt="Profile"
            fill
            className="rounded object-cover"
          />
          <button
            onClick={() => onImageUploaded("")}
            className="absolute top-1 right-1 sm:top-2 sm:right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 touch-manipulation"
          >
            <FiX className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex justify-center">
            <FiUpload className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" />
          </div>
          <div className="px-2">
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Seret gambar ke sini atau{" "}
              <label className="text-teal-600 hover:text-teal-700 cursor-pointer font-medium underline">
                pilih file
                <input
                  type="file"
                  className="hidden"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
              </label>
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">
              JPEG, PNG, WebP, GIF (max. 5MB)
            </p>
          </div>
        </div>
      )}

      {isUploading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-lg">
          <FiLoader className="w-6 h-6 sm:w-8 sm:h-8 animate-spin text-teal-600" />
        </div>
      )}
    </div>
  );
}
