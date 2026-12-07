"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { BannerAdminData } from "../page";
import {
  FiSave,
  FiLoader,
  FiImage,
  FiLink,
  FiType,
  FiPower,
  FiXCircle,
  FiUploadCloud,
  FiEye,
  FiAlertCircle,
  FiCheck,
} from "react-icons/fi";
import Image from "next/image";

interface BannerFormProps {
  initialData?: BannerAdminData | null;
  onFormSubmitSuccess: (banner: BannerAdminData) => void;
}

export default function BannerForm({
  initialData,
  onFormSubmitSuccess,
}: BannerFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title || "");
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");
  const [linkUrl, setLinkUrl] = useState(initialData?.linkUrl || "");
  const [isActive, setIsActive] = useState(initialData?.isActive || false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData?.imageUrl || null
  );

  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [linkValid, setLinkValid] = useState(true);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setImageUrl(initialData.imageUrl || "");
      setLinkUrl(initialData.linkUrl || "");
      setIsActive(initialData.isActive || false);
      setImagePreview(initialData.imageUrl || null);
      setSelectedFile(null);
    } else {
      setTitle("");
      setImageUrl("");
      setLinkUrl("");
      setIsActive(false);
      setImagePreview(null);
      setSelectedFile(null);
    }
  }, [initialData]);

  // Validasi URL real-time
  useEffect(() => {
    if (!linkUrl) {
      setLinkValid(true);
      return;
    }

    const isValid =
      linkUrl.startsWith("http://") ||
      linkUrl.startsWith("https://") ||
      linkUrl.startsWith("/");
    setLinkValid(isValid);
  }, [linkUrl]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      setUploadError(`Tipe file tidak valid. Pilih JPG, PNG, WebP, atau GIF.`);
      setSelectedFile(null);
      setImagePreview(initialData?.imageUrl || imageUrl || null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      // 5MB
      setUploadError(`Ukuran file terlalu besar. Maksimal 5MB.`);
      setSelectedFile(null);
      setImagePreview(initialData?.imageUrl || imageUrl || null);
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    setImageUrl("");
    setUploadError(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    } else {
      setSelectedFile(null);
      setImagePreview(initialData?.imageUrl || imageUrl || null);
    }
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setImagePreview(initialData?.imageUrl || null);
    setUploadError(null);
    const fileInput = document.getElementById(
      "bannerImageFile"
    ) as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setUploadError(null);

    let finalImageUrl = imageUrl;

    if (selectedFile) {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", selectedFile);

      const originalFilename = selectedFile.name;
      const uploadApiUrl = `/api/upload?folder=banners&filename=${encodeURIComponent(originalFilename)}`;

      try {
        const uploadResponse = await fetch(uploadApiUrl, {
          method: "POST",
          body: formData,
        });

        setIsUploading(false);
        if (!uploadResponse.ok) {
          const errData = await uploadResponse
            .json()
            .catch(() => ({ error: "Gagal parse error response upload" }));
          setUploadError(errData.error || "Gagal mengupload gambar.");
          setIsLoading(false);
          return;
        }
        const uploadResult = await uploadResponse.json();
        if (!uploadResult.success || !uploadResult.url) {
          setUploadError(
            uploadResult.error || "URL gambar tidak diterima setelah upload."
          );
          setIsLoading(false);
          return;
        }
        finalImageUrl = uploadResult.url;
      } catch (uploadErr) {
        console.error("Upload error:", uploadErr);
        setUploadError(
          uploadErr instanceof Error
            ? uploadErr.message
            : "Terjadi kesalahan saat upload."
        );
        setIsUploading(false);
        setIsLoading(false);
        return;
      }
    }

    if (!finalImageUrl) {
      setError("Gambar banner wajib diupload atau URL-nya sudah ada.");
      setIsLoading(false);
      return;
    }

    if (!linkValid) {
      setError("Format Link URL tidak valid.");
      setIsLoading(false);
      return;
    }

    const bannerData = {
      title: title || null,
      imageUrl: finalImageUrl,
      linkUrl: linkUrl || null,
      isActive,
    };

    try {
      const apiUrl = initialData?.id
        ? `/api/admin/banner/${initialData.id}`
        : "/api/admin/banner";
      const method = initialData?.id ? "PUT" : "POST";

      const response = await fetch(apiUrl, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bannerData),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Gagal parse error response banner API" }));
        throw new Error(
          errorData.error ||
            `Gagal ${initialData ? "mengupdate" : "menambah"} banner.`
        );
      }

      const result: BannerAdminData = await response.json();
      onFormSubmitSuccess(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      console.error("Form submission error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-xl flex items-start gap-2.5">
              <FiAlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-xs text-red-800 flex-1 break-words">{error}</p>
              <button
                type="button"
                onClick={() => setError(null)}
                className="cursor-pointer text-red-400 hover:text-red-600 shrink-0"
              >
                <FiXCircle className="h-4 w-4" />
              </button>
            </div>
          )}

          {uploadError && (
            <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-start gap-2.5">
              <FiAlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-800 flex-1 break-words">
                Error Upload: {uploadError}
              </p>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="cursor-pointer text-amber-400 hover:text-amber-600 shrink-0"
              >
                <FiXCircle className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-4 order-2 lg:order-1">
              <div>
                <label
                  htmlFor="title"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  Judul Banner{" "}
                  <span className="text-gray-400 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                  <FiType className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    name="title"
                    id="title"
                    value={title ?? ""}
                    onChange={(e) => setTitle(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-sm"
                    placeholder="Contoh: Promo Spesial Lebaran"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="linkUrl"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  Link URL{" "}
                  <span className="text-gray-400 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                  <FiLink className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    name="linkUrl"
                    id="linkUrl"
                    value={linkUrl ?? ""}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    className={`block w-full pl-9 pr-9 py-2 border rounded-lg focus:outline-none text-sm ${
                      linkValid
                        ? "border-gray-300 focus:border-teal-500"
                        : "border-red-300 focus:border-red-500"
                    }`}
                    placeholder="https://tujuan-link.com atau /promo"
                  />
                  {linkUrl && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {linkValid ? (
                        <FiCheck className="h-4 w-4 text-green-500" />
                      ) : (
                        <FiAlertCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  )}
                </div>
                {linkUrl && !linkValid && (
                  <p className="mt-1 text-xs text-red-600">
                    URL harus dimulai dengan http://, https://, atau /
                  </p>
                )}
              </div>

              <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <label
                      htmlFor="isActive"
                      className="text-xs font-semibold text-gray-700 block"
                    >
                      Status Banner
                    </label>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {isActive
                        ? "Banner ditampilkan di website"
                        : "Banner disembunyikan dari website"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-xs font-medium ${isActive ? "text-teal-600" : "text-gray-500"}`}
                    >
                      {isActive ? "Aktif" : "Nonaktif"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsActive(!isActive)}
                      className={`cursor-pointer relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${
                        isActive ? "bg-teal-600" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          isActive ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                    <FiPower
                      className={`h-4 w-4 ${isActive ? "text-teal-600" : "text-gray-400"}`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 order-1 lg:order-2">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Gambar Banner <span className="text-red-500">*</span>
                </label>

                <div
                  className={`relative border-2 border-dashed rounded-xl p-4 transition-colors ${
                    dragActive
                      ? "border-teal-400 bg-teal-50/50"
                      : selectedFile || imagePreview
                        ? "border-teal-300 bg-teal-50/30"
                        : "border-gray-300 bg-gray-50 hover:border-gray-400"
                  } ${isUploading || isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => {
                    if (!isUploading && !isLoading) {
                      document.getElementById("bannerImageFile")?.click();
                    }
                  }}
                >
                  <input
                    type="file"
                    id="bannerImageFile"
                    onChange={handleFileChange}
                    accept="image/jpeg, image/png, image/webp, image/gif"
                    className="hidden"
                    disabled={isUploading || isLoading}
                  />

                  {imagePreview ? (
                    <div className="space-y-3">
                      <div className="relative w-full h-36 rounded-lg overflow-hidden bg-white border">
                        <Image
                          src={imagePreview}
                          alt="Preview Banner"
                          fill
                          className="object-contain"
                          onError={() => {
                            console.warn(
                              "Error loading image preview:",
                              imagePreview
                            );
                          }}
                        />
                      </div>
                      {selectedFile && (
                        <div className="flex items-center justify-between bg-white rounded-lg p-2.5 border">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <FiImage className="h-4 w-4 text-teal-600 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-gray-900 truncate">
                                {selectedFile.name}
                              </p>
                              <p className="text-[11px] text-gray-500">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)}{" "}
                                MB
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeSelectedFile();
                            }}
                            className="cursor-pointer text-red-500 hover:text-red-700 p-1 shrink-0"
                          >
                            <FiXCircle className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <FiUploadCloud className="mx-auto h-8 w-8 text-gray-400" />
                      <p className="text-xs text-gray-600 mt-2">
                        <span className="font-semibold text-teal-600">
                          Klik untuk upload
                        </span>{" "}
                        atau drag &amp; drop
                      </p>
                      <p className="text-[11px] text-gray-400 mt-1">
                        JPG, PNG, WebP, GIF hingga 5MB
                      </p>
                    </div>
                  )}

                  {(isUploading || isLoading) && (
                    <div className="absolute inset-0 bg-white/75 flex items-center justify-center rounded-xl">
                      <div className="text-center">
                        <FiLoader className="animate-spin h-6 w-6 text-teal-600 mx-auto mb-1.5" />
                        <p className="text-xs text-gray-600">
                          {isUploading ? "Mengupload..." : "Menyimpan..."}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {!selectedFile && initialData?.imageUrl && (
                  <div className="mt-2.5 p-2.5 bg-teal-50/60 rounded-lg border border-teal-100">
                    <div className="flex items-center gap-2">
                      <FiEye className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                      <p className="text-xs text-teal-800 break-all">
                        Gambar saat ini:{" "}
                        <a
                          href={initialData.imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium hover:underline"
                        >
                          {initialData.imageUrl.split("/").pop()}
                        </a>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={isLoading || isUploading}
              className="cursor-pointer px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading || isUploading || !linkValid}
              className="cursor-pointer px-4 py-2 text-xs sm:text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center"
            >
              {isLoading || isUploading ? (
                <>
                  <FiLoader className="animate-spin -ml-0.5 mr-2 h-4 w-4" />
                  {isUploading ? "Mengupload..." : "Menyimpan..."}
                </>
              ) : (
                <>
                  <FiSave className="-ml-0.5 mr-2 h-4 w-4" />
                  {initialData ? "Simpan Perubahan" : "Tambah Banner"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
