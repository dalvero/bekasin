/* eslint-disable @typescript-eslint/no-unused-vars */
// app/mystore/listings/new/page.tsx
"use client";

import { useState, FormEvent, ChangeEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Condition } from "@prisma/client";
import {
  FiUploadCloud,
  FiXCircle,
  FiLoader,
  FiSave,
  FiTrash2,
  FiImage,
} from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";

interface ImageItem {
  id: string;
  url: string;
}
interface VariantOption {
  id: string;
  name: string;
  additionalPrice: number;
}
interface VariantGroup {
  name: string;
  options: VariantOption[];
}

export interface ProductData {
  id: string;
  title: string;
  description: string;
  price: number;
  condition: Condition;
  category: string;
  subcategory?: string | null;
  images: ImageItem[];
  stock: number;
  isPublished: boolean;
  isSold: boolean;
  sellerId: string;
  locationCity?: string | null;
  locationProvince?: string | null;
  meetupAvailable: boolean;
  brand?: string | null;
  yearOfPurchase?: number | null;
  usageDuration?: string | null;
  reasonForSelling?: string | null;
  defects?: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  soldAt?: string | null;
  views: number;
  variants?: VariantGroup[];
  store: {
    id: string;
    name: string;
    logo: string | null;
    followers: number;
    locationCity?: string | null;
  };
  rating: number;
  reviewCount: number;
  reviewsData?: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    user: { name: string | null; image: string | null };
  }[];
}

interface NewListingFormData {
  title: string;
  description: string;
  price: string;
  condition: Condition | "";
  category: string;
  subcategory: string;
  stock: string;
  brand: string;
  locationCity: string;
  locationProvince: string;
  meetupAvailable: boolean;
}

interface UploadingFile {
  id: string;
  file: File;
  progress?: number;
  url?: string;
  error?: string;
}

const conditionOptions = Object.values(Condition);
const categoryOptions = [
  "Plastik",
  "Kertas/Karton",
  "Kayu",
  "Logam",
  "Dekorasi & Kerajinan",
  "Kaca & Keramik",
  "Kain",
  "Kabel",
  "Elektronik",
  "Kulit",
  "Karet",
  "Cairan & Kimia",
  "Pertanian & Perkebunan",
  "Perikanan",
  "Campuran/Tidak Terklasifikasi",
];

export default function NewListingPage() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/login?callbackUrl=/mystore/listings/new");
    },
  });

  const initialFormData: NewListingFormData = {
    title: "",
    description: "",
    price: "",
    condition: "",
    category: "",
    subcategory: "",
    stock: "1",
    brand: "",
    locationCity: "",
    locationProvince: "",
    meetupAvailable: false,
  };
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);
  const [formData, setFormData] = useState<NewListingFormData>(initialFormData);
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const resetForm = () => {
    setFormData(initialFormData);
    setUploadedImageUrls([]);
    setUploadingFiles([]);
    setError(null);
    setSuccess(null);
    setValidationErrors({});
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => {
      if (type === "checkbox") {
        const { checked } = e.target as HTMLInputElement;
        return { ...prev, [name]: checked };
      }
      return { ...prev, [name]: value };
    });
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      const currentTotalImages =
        uploadedImageUrls.length +
        uploadingFiles.filter((f) => !f.url && !f.error).length;
      const availableSlots = 8 - currentTotalImages;

      if (files.length > availableSlots) {
        alert(
          `Anda hanya dapat menambahkan ${
            availableSlots > 0 ? availableSlots : 0
          } gambar lagi (maksimal 8).`
        );
        event.target.value = "";
        return;
      }
      files.forEach((file) => uploadSingleFile(file));
      event.target.value = "";
    }
  };

  const uploadSingleFile = async (file: File) => {
    const tempId = `${file.name}-${Date.now()}-${Math.random()}`;
    setUploadingFiles((prev) => [...prev, { id: tempId, file, progress: 0 }]);
    setError(null);
    setValidationErrors((prev) => ({ ...prev, images: undefined }));

    const formDataForUpload = new FormData();
    formDataForUpload.append("file", file);
    try {
      const response = await fetch(
        `/api/upload?folder=products&filename=${encodeURIComponent(file.name)}`,
        {
          method: "POST",
          body: formDataForUpload,
        }
      );
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || result.details || "Gagal mengunggah file."
        );
      }

      setUploadedImageUrls((prev) => [...prev, result.url]);
      setUploadingFiles((prev) =>
        prev
          .map((f) =>
            f.id === tempId ? { ...f, url: result.url, progress: 100 } : f
          )
          .filter((f) => f.id !== tempId || f.url)
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (uploadError: any) {
      console.error("Upload error for file:", file.name, uploadError);
      setUploadingFiles((prev) =>
        prev.map((f) =>
          f.id === tempId
            ? { ...f, error: uploadError.message, progress: undefined }
            : f
        )
      );
    }
  };

  const handleRemoveUploadedImage = (
    indexToRemove: number,
    imageUrl: string
  ) => {
    setUploadedImageUrls((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
    console.log("Requesting delete for image (implement API call):", imageUrl);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    setValidationErrors({});

    let frontendValid = true;
    const currentValidationErrors: Record<string, string[]> = {};

    if (uploadedImageUrls.length === 0) {
      currentValidationErrors.images = ["Minimal unggah 1 gambar."];
      frontendValid = false;
    }
    if (!formData.title.trim() || formData.title.length < 5) {
      currentValidationErrors.title = ["Judul produk minimal 5 karakter."];
      frontendValid = false;
    }
    if (!formData.description.trim() || formData.description.length < 20) {
      currentValidationErrors.description = [
        "Deskripsi produk minimal 20 karakter.",
      ];
      frontendValid = false;
    }
    if (!formData.condition) {
      currentValidationErrors.condition = ["Pilih kondisi produk."];
      frontendValid = false;
    }
    if (!formData.category) {
      currentValidationErrors.category = ["Pilih kategori produk."];
      frontendValid = false;
    }
    const priceValue = parseFloat(formData.price);
    if (isNaN(priceValue) || priceValue < 1) {
      currentValidationErrors.price = ["Harga minimal Rp 1."];
      frontendValid = false;
    }
    const stockValue = parseInt(formData.stock);
    if (isNaN(stockValue) || stockValue < 1) {
      currentValidationErrors.stock = ["Stok minimal 1."];
      frontendValid = false;
    }

    if (!frontendValid) {
      setValidationErrors(currentValidationErrors);
      setError("Periksa kembali isian form Anda.");
      setIsSubmitting(false);
      return;
    }

    const priceInCents = Math.round(priceValue);

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      price: priceInCents,
      condition: formData.condition,
      category: formData.category,
      subcategory: formData.subcategory.trim() || null,
      images: uploadedImageUrls,
      stock: stockValue,
      brand: formData.brand.trim() || null,
      locationCity: formData.locationCity.trim() || null,
      locationProvince: formData.locationProvince.trim() || null,
      meetupAvailable: formData.meetupAvailable,
    };

    try {
      const res = await fetch("/api/mystore/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (!res.ok) {
        if (res.status === 400 && result.details) {
          setValidationErrors(result.details);
          throw new Error(
            result.error || "Data tidak valid. Periksa kembali isian Anda."
          );
        }
        throw new Error(
          result.error || `Gagal menambahkan produk (HTTP ${res.status})`
        );
      }

      setSuccess(
        `Produk "${result.product?.title}" berhasil ditambahkan! Mengarahkan ke daftar produk...`
      );
      resetForm();
      setTimeout(() => {
        router.push("/mystore/listings");
        router.refresh();
      }, 2000);
    } catch (err: unknown) {
      const anError = err as Error;
      console.error("Submit error:", anError);
      setError(anError.message || "Terjadi kesalahan saat menyimpan produk.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sessionStatus === "loading") {
    return <div className="p-6 text-center">Memuat sesi pengguna...</div>;
  }
  if (sessionStatus === "authenticated" && session?.user?.role !== "SELLER") {
    return (
      <div className="p-6 text-center text-red-600">
        Akses ditolak. Hanya Penjual yang dapat menambah produk.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Tambah Produk Baru
        </h1>
        <Link
          href="/mystore/listings"
          className="text-sm text-teal-600 hover:underline"
        >
          Kembali ke Daftar Produk
        </Link>
      </div>

      {error && !success && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm shadow">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-100 text-green-700 rounded-md text-sm shadow">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-8 bg-white p-6 sm:p-8 rounded-lg shadow-xl"
      >
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Judul Produk <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            minLength={5}
            maxLength={100}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm ${
              validationErrors.title ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Contoh: Kamera Analog Bekas Mulus"
          />
          {validationErrors.title && (
            <p className="text-xs text-red-600 mt-1">
              {validationErrors.title.join(", ")}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Deskripsi <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            minLength={20}
            maxLength={5000}
            rows={5}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm ${
              validationErrors.description
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="Jelaskan detail produk..."
          ></textarea>
          {validationErrors.description && (
            <p className="text-xs text-red-600 mt-1">
              {validationErrors.description.join(", ")}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Harga (Rp) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="1"
              step="any"
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm ${
                validationErrors.price ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="500000"
            />
            {validationErrors.price && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.price.join(", ")}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="stock"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Stok <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="stock"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              required
              min="1"
              step="1"
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm ${
                validationErrors.stock ? "border-red-500" : "border-gray-300"
              }`}
            />
            {validationErrors.stock && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.stock.join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
          <div>
            <label
              htmlFor="condition"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Kondisi <span className="text-red-500">*</span>
            </label>
            <select
              id="condition"
              name="condition"
              value={formData.condition}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white sm:text-sm ${
                validationErrors.condition
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="" disabled>
                -- Pilih Kondisi --
              </option>
              {conditionOptions.map((cond) => (
                <option key={cond} value={cond} className="capitalize">
                  {cond.replace(/_/g, " ").toLowerCase()}
                </option>
              ))}
            </select>
            {validationErrors.condition && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.condition.join(", ")}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Kategori <span className="text-red-500">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white sm:text-sm ${
                validationErrors.category ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="" disabled>
                -- Pilih Kategori --
              </option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {validationErrors.category && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.category.join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
          <div>
            <label
              htmlFor="subcategory"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Sub-kategori (Opsional)
            </label>
            <input
              type="text"
              id="subcategory"
              name="subcategory"
              value={formData.subcategory}
              onChange={handleChange}
              maxLength={50}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm ${
                validationErrors.subcategory
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
              placeholder="Kamera SLR"
            />
            {validationErrors.subcategory && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.subcategory.join(", ")}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="brand"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Merek (Opsional)
            </label>
            <input
              type="text"
              id="brand"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              maxLength={50}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm ${
                validationErrors.brand ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Canon"
            />
            {validationErrors.brand && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.brand.join(", ")}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gambar Produk (Min 1, Max {8 - uploadedImageUrls.length} lagi){" "}
            <span className="text-red-500">*</span>
          </label>
          <div
            className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md ${
              validationErrors.images
                ? "border-red-500 bg-red-50"
                : "border-gray-300 hover:border-gray-400"
            }`}
          >
            <div className="space-y-1 text-center">
              <FiImage className="mx-auto h-12 w-12 text-gray-400" />
              <div className="flex text-sm text-gray-600">
                <label
                  htmlFor="file-upload-input-actual"
                  className="relative cursor-pointer bg-white rounded-md font-medium text-teal-600 hover:text-teal-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-teal-500"
                >
                  <span>Pilih file</span>
                  <input
                    id="file-upload-input-actual"
                    name="file-upload-input-actual"
                    type="file"
                    className="sr-only"
                    multiple
                    accept="image/png, image/jpeg, image/gif, image/webp"
                    onChange={handleFileSelect}
                    disabled={
                      uploadedImageUrls.length >= 8 ||
                      uploadingFiles.some((f) => !f.url && !f.error)
                    }
                  />
                </label>
                <p className="pl-1">atau tarik & lepas</p>
              </div>
              <p className="text-xs text-gray-500">
                PNG, JPG, GIF, WEBP (Max 5MB per file)
              </p>
            </div>
          </div>
          {validationErrors.images && (
            <p className="text-xs text-red-600 mt-1">
              {validationErrors.images.join(", ")}
            </p>
          )}

          {uploadingFiles.filter((f) => !f.url && !f.error).length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium text-gray-700">Mengunggah...</p>
              {uploadingFiles
                .filter((f) => !f.url && !f.error)
                .map((upFile) => (
                  <div
                    key={upFile.id}
                    className="text-xs text-gray-600 flex items-center justify-between p-2 bg-gray-100 rounded-md"
                  >
                    <span className="truncate max-w-[70%]">
                      {upFile.file.name} ({(upFile.file.size / 1024).toFixed(1)}{" "}
                      KB)
                    </span>
                    <FiLoader className="animate-spin text-teal-500" />
                  </div>
                ))}
            </div>
          )}
          {uploadingFiles
            .filter((f) => f.error)
            .map((errFile) => (
              <div
                key={errFile.id}
                className="mt-2 text-xs text-red-600 p-2 bg-red-50 rounded-md"
              >
                Gagal unggah:{" "}
                <span className="font-medium">{errFile.file.name}</span> -{" "}
                {errFile.error}
                <button
                  type="button"
                  onClick={() => uploadSingleFile(errFile.file)}
                  className="ml-2 text-teal-600 hover:underline"
                >
                  Coba lagi
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setUploadingFiles((prev) =>
                      prev.filter((f) => f.id !== errFile.id)
                    )
                  }
                  className="ml-2 text-gray-500 hover:underline"
                >
                  Hapus
                </button>
              </div>
            ))}
          {uploadedImageUrls.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">
                Gambar Terunggah ({uploadedImageUrls.length}/8):
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3">
                {uploadedImageUrls.map((url, index) => (
                  <div
                    key={url}
                    className="relative aspect-square border rounded-md overflow-hidden group shadow-sm bg-gray-100"
                  >
                    <Image
                      src={url}
                      alt={`Preview produk ${index + 1}`}
                      fill
                      className="object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/images/placeholder-product.svg";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveUploadedImage(index, url)}
                      className="absolute top-0.5 right-0.5 p-0.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                      title="Hapus gambar"
                    >
                      <FiXCircle size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
          <div>
            <label
              htmlFor="locationCity"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Kota/Kabupaten (Opsional)
            </label>
            <input
              type="text"
              id="locationCity"
              name="locationCity"
              value={formData.locationCity}
              onChange={handleChange}
              maxLength={50}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm ${
                validationErrors.locationCity
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
              placeholder="Jakarta Selatan"
            />
            {validationErrors.locationCity && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.locationCity.join(", ")}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="locationProvince"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Provinsi (Opsional)
            </label>
            <input
              type="text"
              id="locationProvince"
              name="locationProvince"
              value={formData.locationProvince}
              onChange={handleChange}
              maxLength={50}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm ${
                validationErrors.locationProvince
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
              placeholder="DKI Jakarta"
            />
            {validationErrors.locationProvince && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.locationProvince.join(", ")}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-start">
          <div className="flex items-center h-5">
            <input
              id="meetupAvailable"
              name="meetupAvailable"
              type="checkbox"
              checked={formData.meetupAvailable}
              onChange={handleChange}
              className="focus:ring-teal-500 h-4 w-4 text-teal-600 border-gray-300 rounded"
            />
          </div>
          <div className="ml-3 text-sm">
            <label
              htmlFor="meetupAvailable"
              className="font-medium text-gray-700"
            >
              Bersedia Meetup/COD
            </label>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-200 flex flex-col sm:flex-row justify-end sm:space-x-3 space-y-3 sm:space-y-0">
          <Link
            href="/mystore/listings"
            className="w-full sm:w-auto justify-center inline-flex items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={
              isSubmitting ||
              sessionStatus !== "authenticated" ||
              uploadingFiles.some((f) => !f.url && !f.error)
            }
            className="w-full sm:w-auto inline-flex justify-center items-center py-2 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                {" "}
                <FiLoader className="animate-spin mr-2" /> Menyimpan...{" "}
              </>
            ) : (
              <>
                {" "}
                <FiSave className="mr-2" /> Simpan Produk (Draft){" "}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
