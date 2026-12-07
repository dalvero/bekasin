"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FiUpload, FiX } from "react-icons/fi";

interface FormData {
  title: string;
  description: string;
  category: string;
  tags: string[];
  images: File[];
}

export default function NewWorkPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    category: "",
    tags: [],
    images: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newPreviewUrls = files.map((file) => URL.createObjectURL(file));

    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...files],
    }));
    setPreviewUrls((prev) => [...prev, ...newPreviewUrls]);
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
        setFormData((prev) => ({
          ...prev,
          tags: [...prev.tags, tagInput.trim()],
        }));
        setTagInput("");
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const imageUrls = await Promise.all(
        formData.images.map(async (image) => {
          const formData = new FormData();
          formData.append("file", image);

          const response = await fetch(
            `/api/upload?folder=partners/works&filename=${encodeURIComponent(image.name)}`,
            {
              method: "POST",
              body: formData,
            }
          );

          if (!response.ok) {
            throw new Error("Failed to upload image");
          }

          const data = await response.json();
          return data.url;
        })
      );

      const response = await fetch("/api/mitra/works", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          images: imageUrls,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create work");
      }

      router.push("/mitra/dashboard/works");
    } catch (error) {
      console.error("Error creating work:", error);
      alert("Terjadi kesalahan saat membuat karya");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-0">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 sm:mb-8">
        Tambah Karya Baru
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2"
          >
            Judul
          </label>
          <input
            type="text"
            id="title"
            required
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            className="block w-full rounded-md bg-white border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 py-2.5 sm:py-2 px-3 text-sm sm:text-base"
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2"
          >
            Deskripsi
          </label>
          <textarea
            id="description"
            required
            rows={4}
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: e.target.value }))
            }
            className="block w-full rounded-md bg-white border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 py-2.5 sm:py-2 px-3 text-sm sm:text-base resize-none"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2"
          >
            Kategori
          </label>
          <input
            type="text"
            id="category"
            required
            value={formData.category}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, category: e.target.value }))
            }
            className="block w-full rounded-md bg-white border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 py-2.5 sm:py-2 px-3 text-sm sm:text-base"
          />
        </div>

        <div>
          <label
            htmlFor="tags"
            className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2"
          >
            Tag (tekan Enter atau koma untuk menambahkan)
          </label>
          <input
            type="text"
            id="tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagInputKeyDown}
            className="block w-full rounded-md bg-white border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 py-2.5 sm:py-2 px-3 text-sm sm:text-base"
          />
          <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
            {formData.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs sm:text-sm font-medium bg-purple-100 text-purple-800"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1.5 inline-flex items-center justify-center rounded-full hover:bg-purple-200 touch-manipulation"
                >
                  <FiX className="h-3 w-3 sm:h-4 sm:w-4" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Gambar
          </label>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {previewUrls.map((url, index) => (
              <div key={index} className="relative">
                <div className="relative h-40 sm:h-48 rounded-lg overflow-hidden">
                  <Image
                    src={url}
                    alt={`Preview ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-gray-100 touch-manipulation"
                >
                  <FiX className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            ))}
            {previewUrls.length < 5 && (
              <div className="relative h-40 sm:h-48">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="h-full border-2 border-dashed bg-white border-gray-300 rounded-lg flex items-center justify-center">
                  <div className="text-center px-4">
                    <FiUpload className="mx-auto h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                    <span className="mt-2 block text-xs sm:text-sm font-medium text-gray-600">
                      Upload Gambar
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
          <p className="mt-2 text-xs sm:text-sm text-gray-500">
            Maksimal 5 gambar. Format yang didukung: JPG, PNG, GIF
          </p>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 sm:py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan Karya"}
          </button>
        </div>
      </form>
    </div>
  );
}
