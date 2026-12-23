"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FiUpload, FiX } from "react-icons/fi";

import type { PartnerWork as Work } from "@/types/partner";

interface Props {
  params: {
    id: string;
  };
}

export default function EditWorkPage({ params }: Props) {
  const router = useRouter();
  const [work, setWork] = useState<Work | null>(null);
  const [formData, setFormData] = useState<Omit<Work, "id" | "createdAt">>({
    title: "",
    description: "",
    category: "",
    tags: [],
    images: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [newImages, setNewImages] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchWork = async () => {
      try {
        const response = await fetch(`/api/mitra/works/${params.id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch work");
        }

        setWork(data.work);
        setFormData({
          title: data.work.title,
          description: data.work.description,
          category: data.work.category,
          tags: data.work.tags,
          images: data.work.images,
        });
      } catch (error) {
        console.error("Error fetching work:", error);
        alert("Terjadi kesalahan saat memuat data karya");
        router.push("/mitra/dashboard/works");
      } finally {
        setIsLoading(false);
      }
    };

    fetchWork();
  }, [params.id, router]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setNewImages((prev) => [...prev, ...files]);
  };

  const removeExistingImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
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
      const newImageUrls = await Promise.all(
        newImages.map(async (image) => {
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

      const response = await fetch(`/api/mitra/works/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          images: [...formData.images, ...newImageUrls],
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update work");
      }

      router.push("/mitra/dashboard/works");
    } catch (error) {
      console.error("Error updating work:", error);
      alert("Terjadi kesalahan saat memperbarui karya");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6 p-4">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="space-y-4">
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!work) {
    return null;
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex justify-between items-center">
        <h1 className="text-lg sm:text-xl font-bold text-gray-900">
          Edit Karya
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full bg-white p-6 sm:p-8 rounded-lg shadow-sm border border-gray-200 space-y-6"
      >
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-1"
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
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:border-teal-600 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Deskripsi
          </label>
          <textarea
            id="description"
            required
            rows={4}
            value={formData.description}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, description: e.target.value }));
              e.target.style.height = "auto";
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:border-teal-600 text-sm resize-none overflow-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-700 mb-2"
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
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="tags"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Tag (tekan Enter atau koma untuk menambahkan)
          </label>
          <input
            type="text"
            id="tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagInputKeyDown}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-sm"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {formData.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-teal-200 transition-colors"
                >
                  <FiX className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gambar
          </label>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {formData.images.map((url, index) => (
              <div key={index} className="relative">
                <div className="relative h-40 sm:h-48 rounded-lg overflow-hidden">
                  <Image
                    src={url}
                    alt={`Image ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeExistingImage(index)}
                  className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-gray-100 transition-colors"
                >
                  <FiX className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            ))}

            {newImages.map((file, index) => (
              <div key={`new-${index}`} className="relative">
                <div className="relative h-40 sm:h-48 rounded-lg overflow-hidden">
                  <Image
                    src={URL.createObjectURL(file)}
                    alt={`New Image ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeNewImage(index)}
                  className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-gray-100 transition-colors"
                >
                  <FiX className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            ))}

            {formData.images.length + newImages.length < 5 && (
              <div className="relative h-40 sm:h-48">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="h-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:border-teal-400 transition-colors">
                  <div className="text-center p-4">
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
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
