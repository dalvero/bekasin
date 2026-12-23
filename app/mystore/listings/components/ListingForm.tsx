"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Condition } from "@prisma/client";
import {
  FiUploadCloud,
  FiXCircle,
  FiLoader,
  FiSave,
  FiTrash2,
} from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";
import { showToast } from "@/app/components/CustomToast";
import ConfirmDeleteDialog from "@/app/admin/components/ConfirmDeleteDialog";
import { CustomSelect } from "@/app/components/ui/CustomSelect";

interface ListingFormState {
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
  isPublished: boolean;
}

interface UploadingFile {
  id: string;
  file: File;
  url?: string;
  error?: string;
}

interface ListingFormProps {
  mode: "create" | "edit";
  listingId?: string;
}

const CONDITION_OPTIONS = Object.values(Condition);
const CATEGORY_OPTIONS = [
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

const INITIAL_FORM_DATA: ListingFormState = {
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
  isPublished: true,
};

const inputClass = (hasError?: boolean) =>
  `w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:border-teal-600 sm:text-sm ${
    hasError ? "border-red-500" : "border-gray-300"
  }`;

export function ListingForm({ mode, listingId }: ListingFormProps) {
  const isEdit = mode === "edit";
  const router = useRouter();
  const callbackUrl = isEdit
    ? `/mystore/listings/${listingId}/edit`
    : "/mystore/listings/new";

  const { data: session, status: sessionStatus } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace(`/login?callbackUrl=${callbackUrl}`);
    },
  });

  const [formData, setFormData] = useState<ListingFormState | null>(
    isEdit ? null : INITIAL_FORM_DATA
  );
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  useEffect(() => {
    if (!isEdit || !listingId || sessionStatus !== "authenticated") return;
    setIsLoadingData(true);
    setError(null);
    setValidationErrors({});

    fetch(`/api/mystore/listings/${listingId}`)
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(
            errData.error || `Gagal mengambil data produk (${res.status})`
          );
        }
        return res.json();
      })
      .then((data) => {
        if (!data) throw new Error("Data produk tidak ditemukan.");
        setFormData({
          title: data.title || "",
          description: data.description || "",
          price: data.price ? data.price.toString() : "",
          condition: data.condition || "",
          category: data.category || "",
          subcategory: data.subcategory || "",
          stock: data.stock !== undefined ? data.stock.toString() : "0",
          brand: data.brand || "",
          locationCity: data.locationCity || "",
          locationProvince: data.locationProvince || "",
          meetupAvailable: Boolean(data.meetupAvailable),
          isPublished: Boolean(data.isPublished),
        });
        setUploadedImageUrls(Array.isArray(data.images) ? data.images : []);
      })
      .catch((err: Error) => {
        setError(err.message || "Gagal memuat data produk.");
      })
      .finally(() => setIsLoadingData(false));
  }, [isEdit, listingId, sessionStatus]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => {
      if (!prev) return null;
      if (type === "checkbox") {
        return { ...prev, [name]: (e.target as HTMLInputElement).checked };
      }
      return { ...prev, [name]: value };
    });
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const uploadSingleFile = async (file: File) => {
    const tempId = `${file.name}-${Date.now()}-${Math.random()}`;
    setUploadingFiles((prev) => [...prev, { id: tempId, file }]);
    setError(null);
    setValidationErrors((prev) => ({ ...prev, images: undefined }));

    const uploadBody = new FormData();
    uploadBody.append("file", file);

    try {
      const response = await fetch(
        `/api/upload?folder=products&filename=${encodeURIComponent(file.name)}`,
        { method: "POST", body: uploadBody }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(
          result.error || result.details || "Gagal mengunggah file."
        );
      }
      setUploadedImageUrls((prev) => [...prev, result.url]);
      setUploadingFiles((prev) => prev.filter((f) => f.id !== tempId));
    } catch (uploadError: any) {
      console.error("Upload error for file:", file.name, uploadError);
      setUploadingFiles((prev) =>
        prev.map((f) =>
          f.id === tempId ? { ...f, error: uploadError.message } : f
        )
      );
    }
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    const files = Array.from(event.target.files);
    const activeCount =
      uploadedImageUrls.length +
      uploadingFiles.filter((f) => !f.url && !f.error).length;
    const availableSlots = 8 - activeCount;

    if (files.length > availableSlots) {
      showToast(
        `Anda hanya dapat menambahkan ${Math.max(availableSlots, 0)} gambar lagi (maksimal 8).`,
        "error",
        3000
      );
      event.target.value = "";
      return;
    }
    files.forEach(uploadSingleFile);
    event.target.value = "";
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || !formData) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    setValidationErrors({});

    const errs: Record<string, string[]> = {};
    if (uploadedImageUrls.length === 0) errs.images = ["Minimal unggah 1 gambar."];
    if (formData.title.trim().length < 5) errs.title = ["Judul produk minimal 5 karakter."];
    if (!isEdit && formData.description.trim().length < 20) {
      errs.description = ["Deskripsi produk minimal 20 karakter."];
    }
    if (!formData.condition) errs.condition = ["Pilih kondisi produk."];
    if (!formData.category) errs.category = ["Pilih kategori produk."];

    const priceValue = parseFloat(formData.price);
    if (isNaN(priceValue) || priceValue < 1) errs.price = ["Harga minimal Rp 1."];

    const stockValue = parseInt(formData.stock, 10);
    const minStock = isEdit ? 0 : 1;
    if (isNaN(stockValue) || stockValue < minStock) {
      errs.stock = [isEdit ? "Stok tidak boleh negatif." : "Stok minimal 1."];
    }

    if (Object.keys(errs).length > 0) {
      setValidationErrors(errs);
      setError("Periksa kembali isian form Anda.");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      price: Math.round(priceValue),
      condition: formData.condition,
      category: formData.category,
      subcategory: formData.subcategory.trim() || null,
      images: uploadedImageUrls,
      stock: stockValue,
      brand: formData.brand.trim() || null,
      locationCity: formData.locationCity.trim() || null,
      locationProvince: formData.locationProvince.trim() || null,
      meetupAvailable: formData.meetupAvailable,
      ...(isEdit ? { isPublished: formData.isPublished } : {}),
    };

    try {
      const endpoint = isEdit
        ? `/api/mystore/listings/${listingId}`
        : "/api/mystore/listings";
      const res = await fetch(endpoint, {
        method: isEdit ? "PUT" : "POST",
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
          result.error ||
            `Gagal ${isEdit ? "memperbarui" : "menambahkan"} produk (HTTP ${res.status})`
        );
      }

      if (isEdit) {
        setSuccess(
          `Produk "${result.product?.title || formData.title}" berhasil diperbarui!`
        );
      } else {
        setSuccess(
          `Produk "${result.product?.title}" berhasil ditambahkan! Mengarahkan ke daftar produk...`
        );
        setFormData(INITIAL_FORM_DATA);
        setUploadedImageUrls([]);
        setUploadingFiles([]);
        setTimeout(() => {
          router.push("/mystore/listings");
          router.refresh();
        }, 2000);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan produk.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!isEdit || !listingId || !formData) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/mystore/listings/${listingId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(
          errorData.error || `Gagal menghapus produk (HTTP ${res.status})`
        );
      }
      setIsDeleteDialogOpen(false);
      showToast("Produk berhasil dihapus!", "success");
      router.push("/mystore/listings");
      router.refresh();
    } catch (err: any) {
      const msg = err.message || "Gagal menghapus produk.";
      setError(msg);
      showToast(msg, "error");
      setIsSubmitting(false);
    }
  };

  if (sessionStatus === "loading" || isLoadingData) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <FiLoader className="animate-spin text-4xl text-teal-500" />
        <span className="ml-3 text-gray-600">
          {isEdit ? "Memuat data produk..." : "Memuat sesi pengguna..."}
        </span>
      </div>
    );
  }

  if (sessionStatus === "authenticated" && session?.user?.role !== "SELLER") {
    return (
      <div className="p-6 text-center text-red-600">
        Akses ditolak. Hanya Penjual yang dapat {isEdit ? "mengedit" : "menambah"} produk.
      </div>
    );
  }

  if (!formData) {
    return (
      <div className="p-6 text-center text-red-600 bg-red-100 rounded-md shadow">
        {error || "Data produk tidak dapat dimuat atau tidak ditemukan."}{" "}
        <Link href="/mystore/listings" className="block mt-4 text-teal-500 hover:underline">
          Kembali
        </Link>
      </div>
    );
  }

  const activeCategoryOptions =
    formData.category && !CATEGORY_OPTIONS.includes(formData.category)
      ? [formData.category, ...CATEGORY_OPTIONS]
      : CATEGORY_OPTIONS;

  return (
    <div className="w-full space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-900">
            {isEdit ? "Edit Produk" : "Tambah Produk Baru"}
          </h1>
          {isEdit && (
            <p className="text-sm text-gray-500 mt-1 truncate max-w-md" title={formData.title}>
              Mengedit: {formData.title}
            </p>
          )}
        </div>
        {isEdit ? (
          <button
            type="button"
            onClick={() => setIsDeleteDialogOpen(true)}
            disabled={isSubmitting}
            className="cursor-pointer flex items-center text-sm text-red-600 hover:text-red-700 disabled:opacity-50 p-2 rounded-md hover:bg-red-50 transition-colors"
          >
            <FiTrash2 className="mr-1.5 h-4 w-4" /> Hapus
          </button>
        ) : (
          <Link href="/mystore/listings" className="text-sm text-teal-600 hover:underline">
            Kembali ke Daftar Produk
          </Link>
        )}
      </div>

      {error && !success && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm shadow">{error}</div>
      )}
      {success && (
        <div className="p-3 bg-green-100 text-green-700 rounded-md text-sm shadow">{success}</div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-8 bg-white p-6 sm:p-8 rounded-lg shadow-xl"
      >
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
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
            className={inputClass(Boolean(validationErrors.title))}
            placeholder="Contoh: Kamera Analog Bekas Mulus"
          />
          {validationErrors.title && (
            <p className="text-xs text-red-600 mt-1">{validationErrors.title.join(", ")}</p>
          )}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Deskripsi Produk <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={formData.description}
            onChange={handleChange}
            required
            minLength={20}
            maxLength={5000}
            className={inputClass(Boolean(validationErrors.description))}
            placeholder="Jelaskan kondisi barang, kelengkapan, ukuran, minus jika ada, dll."
          />
          {validationErrors.description && (
            <p className="text-xs text-red-600 mt-1">{validationErrors.description.join(", ")}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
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
              className={inputClass(Boolean(validationErrors.price))}
              placeholder="Contoh: 150000"
            />
            {validationErrors.price && (
              <p className="text-xs text-red-600 mt-1">{validationErrors.price.join(", ")}</p>
            )}
          </div>

          <div>
            <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-1">
              Stok <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="stock"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              required
              min={isEdit ? "0" : "1"}
              step="1"
              className={inputClass(Boolean(validationErrors.stock))}
              placeholder="1"
            />
            {validationErrors.stock && (
              <p className="text-xs text-red-600 mt-1">{validationErrors.stock.join(", ")}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
          <div>
            <label htmlFor="condition" className="block text-sm font-medium text-gray-700 mb-1">
              Kondisi <span className="text-red-500">*</span>
            </label>
            <CustomSelect
              value={formData.condition}
              onChange={(val) => {
                setFormData((prev) =>
                  prev ? { ...prev, condition: val as Condition | "" } : null
                );
                if (validationErrors.condition) {
                  setValidationErrors((prev) => {
                    const next = { ...prev };
                    delete next.condition;
                    return next;
                  });
                }
              }}
              ariaLabel="Kondisi produk"
              placeholder="-- Pilih Kondisi --"
              align="left"
              className="w-full"
              options={[
                { value: "", label: "-- Pilih Kondisi --" },
                ...CONDITION_OPTIONS.map((cond) => ({
                  value: cond,
                  label: cond.replace("_", " "),
                })),
              ]}
            />
            {validationErrors.condition && (
              <p className="text-xs text-red-600 mt-1">{validationErrors.condition.join(", ")}</p>
            )}
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Kategori <span className="text-red-500">*</span>
            </label>
            <CustomSelect
              value={formData.category}
              onChange={(val) => {
                setFormData((prev) => (prev ? { ...prev, category: val } : null));
                if (validationErrors.category) {
                  setValidationErrors((prev) => {
                    const next = { ...prev };
                    delete next.category;
                    return next;
                  });
                }
              }}
              ariaLabel="Kategori produk"
              placeholder="-- Pilih Kategori --"
              align="left"
              className="w-full"
              options={[
                { value: "", label: "-- Pilih Kategori --" },
                ...activeCategoryOptions.map((cat) => ({
                  value: cat,
                  label: cat,
                })),
              ]}
            />
            {validationErrors.category && (
              <p className="text-xs text-red-600 mt-1">{validationErrors.category.join(", ")}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
          <div>
            <label htmlFor="subcategory" className="block text-sm font-medium text-gray-700 mb-1">
              Sub-Kategori (Opsional)
            </label>
            <input
              type="text"
              id="subcategory"
              name="subcategory"
              value={formData.subcategory}
              onChange={handleChange}
              maxLength={50}
              className={inputClass(Boolean(validationErrors.subcategory))}
              placeholder="Contoh: Botol PET, Papan Kayu"
            />
          </div>

          <div>
            <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-1">
              Merek (Opsional)
            </label>
            <input
              type="text"
              id="brand"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              maxLength={50}
              className={inputClass(Boolean(validationErrors.brand))}
              placeholder="Contoh: Sony, IKEA, Tanpa Merek"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Gambar Produk <span className="text-red-500">*</span> (Minimal 1, Maksimal 8)
          </label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <FiUploadCloud className="mx-auto h-12 w-12 text-gray-400" />
              <div className="flex text-sm text-gray-600 justify-center">
                <label
                  htmlFor="file-upload"
                  className={`relative cursor-pointer bg-white rounded-md font-medium text-teal-600 hover:text-teal-500 ${
                    uploadedImageUrls.length +
                      uploadingFiles.filter((f) => !f.url && !f.error).length >=
                    8
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  <span>Unggah file</span>
                  <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileSelect}
                    disabled={
                      uploadedImageUrls.length +
                        uploadingFiles.filter((f) => !f.url && !f.error).length >=
                      8
                    }
                    className="sr-only"
                  />
                </label>
                <p className="pl-1">atau tarik dan lepas</p>
              </div>
              <p className="text-xs text-gray-500">PNG, JPG, GIF, WEBP hingga 5MB</p>
            </div>
          </div>

          {validationErrors.images && (
            <p className="text-xs text-red-600 mt-1">{validationErrors.images.join(", ")}</p>
          )}

          {uploadingFiles
            .filter((f) => !f.url && !f.error)
            .map((upFile) => (
              <div
                key={upFile.id}
                className="mt-2 flex items-center text-xs text-gray-500 p-2 bg-gray-50 rounded border"
              >
                <FiLoader className="animate-spin mr-2 h-4 w-4 text-teal-500" />
                <span>Mengunggah {upFile.file.name}...</span>
              </div>
            ))}

          {uploadingFiles
            .filter((f) => f.error)
            .map((errFile) => (
              <div
                key={errFile.id}
                className="mt-2 flex items-center text-xs text-red-600 p-2 bg-red-50 rounded border border-red-200"
              >
                <FiXCircle className="mr-2 h-4 w-4 flex-shrink-0" />
                <span className="truncate">
                  Gagal unggah {errFile.file.name}: {errFile.error}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setUploadingFiles((prev) => prev.filter((f) => f.id !== errFile.id));
                    uploadSingleFile(errFile.file);
                  }}
                  className="ml-auto text-teal-600 hover:underline font-medium pl-2"
                >
                  Coba lagi
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setUploadingFiles((prev) => prev.filter((f) => f.id !== errFile.id))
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
                    key={`${url}-${index}`}
                    className="relative aspect-square border rounded-md overflow-hidden group shadow-sm bg-gray-100"
                  >
                    <Image
                      src={url}
                      alt={`Preview produk ${index + 1}`}
                      fill
                      className="object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/images/placeholder-product.svg";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setUploadedImageUrls((prev) => prev.filter((_, i) => i !== index))
                      }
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
            <label htmlFor="locationCity" className="block text-sm font-medium text-gray-700 mb-1">
              Kota/Kabupaten (Opsional)
            </label>
            <input
              type="text"
              id="locationCity"
              name="locationCity"
              value={formData.locationCity}
              onChange={handleChange}
              maxLength={50}
              className={inputClass(Boolean(validationErrors.locationCity))}
            />
          </div>
          <div>
            <label htmlFor="locationProvince" className="block text-sm font-medium text-gray-700 mb-1">
              Provinsi (Opsional)
            </label>
            <input
              type="text"
              id="locationProvince"
              name="locationProvince"
              value={formData.locationProvince}
              onChange={handleChange}
              maxLength={50}
              className={inputClass(Boolean(validationErrors.locationProvince))}
            />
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
              className=" h-4 w-4 text-teal-600 border-gray-300 rounded"
            />
          </div>
          <div className="ml-3 text-sm">
            <label htmlFor="meetupAvailable" className="font-medium text-gray-700">
              Bersedia Meetup/COD
            </label>
          </div>
        </div>

        {isEdit && (
          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                id="isPublished"
                name="isPublished"
                type="checkbox"
                checked={formData.isPublished}
                onChange={handleChange}
                className=" h-4 w-4 text-teal-600 border-gray-300 rounded"
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="isPublished" className="font-medium text-gray-700">
                Publikasikan Produk
              </label>
              <p className="text-gray-500">
                Centang agar produk tampil di halaman pencarian.
              </p>
            </div>
          </div>
        )}

        <div className="pt-6 border-t border-gray-200 flex flex-col gap-3 sm:flex-row sm:justify-end sm:space-x-3">
          <Link
            href="/mystore/listings"
            className="w-full sm:w-auto order-2 sm:order-1 justify-center inline-flex items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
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
            className="w-full sm:w-auto order-1 sm:order-2 inline-flex justify-center items-center py-2 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <FiLoader className="animate-spin mr-2 h-4 w-4" />
                Menyimpan...
              </>
            ) : (
              <>
                <FiSave className="mr-2 h-4 w-4" />
                {isEdit ? "Simpan Perubahan" : "Simpan Produk"}
              </>
            )}
          </button>
        </div>
      </form>

      <ConfirmDeleteDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Produk"
        itemType="produk"
        itemName={formData.title}
        isDeleting={isSubmitting}
      />
    </div>
  );
}
