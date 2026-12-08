"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { FiSave, FiLoader, FiImage, FiArrowLeft, FiX } from "react-icons/fi";
import { toast } from "react-hot-toast";
import dynamic from "next/dynamic";
import ImageWithFallback from "@/app/components/ImageWithFallback";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

const ReactQuill = dynamic(() => import("react-quill"), {
  ssr: false,
  loading: () => (
    <p className="p-3 text-xs text-teal-600 font-medium">Memuat editor...</p>
  ),
});

import "react-quill/dist/quill.snow.css";

const MAX_EXCERPT_WORDS = 40;

const countWords = (text: string) =>
  text.trim() ? text.trim().split(/\s+/).length : 0;

interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface ArticleFormData {
  title: string;
  content: string;
  excerpt: string;
  image: string;
  mainImageCaption: string;
  authorName: string;
  location: string;
  publishedAt: string;
  sourceName: string;
  sourceUrl: string;
  tags: string[];
  categoryId: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

interface ArticleEditorFormProps {
  mode: "create" | "edit";
  articleId?: string;
  initialData?: Partial<ArticleFormData>;
}

const getTodayDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export default function ArticleEditorForm({
  mode,
  articleId,
  initialData,
}: ArticleEditorFormProps) {
  const router = useRouter();
  const invalidatePrefix = useProfileCacheStore((s) => s.invalidatePrefix);
  const { data: session } = useSession();
  const excerptRef = useRef<HTMLTextAreaElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ArticleFormData>({
    title: initialData?.title ?? "",
    content: initialData?.content ?? "",
    excerpt: initialData?.excerpt ?? "",
    image: initialData?.image ?? "",
    mainImageCaption: initialData?.mainImageCaption ?? "",
    authorName: initialData?.authorName ?? "",
    location: initialData?.location ?? "",
    publishedAt: initialData?.publishedAt ?? getTodayDateString(),
    sourceName: initialData?.sourceName ?? "",
    sourceUrl: initialData?.sourceUrl ?? "",
    tags: initialData?.tags ?? [],
    categoryId: initialData?.categoryId ?? null,
    status: initialData?.status ?? "DRAFT",
  });
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData?.image || null
  );

  // Nama penulis default dari session saat mode buat jika masih kosong
  useEffect(() => {
    if (mode === "create" && session?.user?.name) {
      setForm((prev) =>
        prev.authorName ? prev : { ...prev, authorName: session.user.name || "" }
      );
    }
  }, [mode, session?.user?.name]);

  // Sesuaikan tinggi textarea ringkasan secara otomatis
  useEffect(() => {
    const el = excerptRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 64)}px`;
  }, [form.excerpt]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/categories", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch categories");
        return res.json();
      })
      .then((data) => setCategories(data.categories || []))
      .catch((error) => {
        if ((error as Error)?.name === "AbortError") return;
        console.error("Error fetching categories:", error);
        toast.error("Gagal memuat kategori");
      });

    return () => controller.abort();
  }, []);

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike", "blockquote"],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ indent: "-1" }, { indent: "+1" }],
        [{ align: [] }],
        ["link", "image"],
        ["clean"],
      ],
    }),
    []
  );

  const formats = useMemo(
    () => [
      "header",
      "bold",
      "italic",
      "underline",
      "strike",
      "blockquote",
      "list",
      "bullet",
      "indent",
      "align",
      "link",
      "image",
    ],
    []
  );

  const excerptWordCount = countWords(form.excerpt);
  const isExcerptOverLimit = excerptWordCount > MAX_EXCERPT_WORDS;

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      toast.error("Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.");
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("Ukuran file terlalu besar. Maksimal 5MB.");
      return;
    }

    const loadingToast = toast.loading("Mengunggah gambar...");
    setIsUploading(true);

    try {
      const response = await fetch(
        `/api/upload?folder=articles&filename=${encodeURIComponent(file.name)}`,
        { method: "POST", body: file }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.details || "Gagal mengunggah gambar"
        );
      }

      if (data.url) {
        setForm((prev) => ({ ...prev, image: data.url }));
        setImagePreview(data.url);
        toast.success("Gambar berhasil diunggah!");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error(
        error instanceof Error ? error.message : "Gagal mengunggah gambar"
      );
    } finally {
      setIsUploading(false);
      toast.dismiss(loadingToast);
    }
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tags = e.target.value.split(",").map((tag) => tag.trim());
    setForm((prev) => ({ ...prev, tags }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isExcerptOverLimit) {
      toast.error(`Ringkasan maksimal ${MAX_EXCERPT_WORDS} kata.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint =
        mode === "edit" && articleId
          ? `/api/admin/article/${articleId}`
          : "/api/admin/article";
      const method = mode === "edit" ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data.error ||
            (mode === "edit"
              ? "Gagal memperbarui artikel"
              : "Gagal membuat artikel")
        );
      }

      toast.success(
        data.message ||
          (mode === "edit"
            ? "Artikel berhasil diperbarui!"
            : "Artikel berhasil dibuat!")
      );
      invalidatePrefix("admin:articles");
      router.push("/admin/article");
    } catch (error) {
      console.error("Error saving article:", error);
      toast.error(
        error instanceof Error ? error.message : "Gagal menyimpan artikel"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/admin/article"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 mb-2"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Artikel</span>
        </Link>
        <h1 className="text-lg font-semibold text-gray-800">
          {mode === "edit" ? "Edit Artikel" : "Tambah Artikel Baru"}
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {mode === "edit"
            ? "Perbarui isi, metadata penulis, dan referensi artikel"
            : "Tulis dan publikasikan artikel edukasi untuk pengguna Bekasin"}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Judul */}
          <div>
            <label
              htmlFor="title"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              Judul Artikel <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              required
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800"
              placeholder="Masukkan judul artikel yang menarik"
            />
          </div>

          {/* Ringkasan Otomatis & Batas Kata */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="excerpt"
                className="block text-xs font-medium text-gray-700"
              >
                Ringkasan Artikel <span className="text-red-500">*</span>
              </label>
              <span
                className={`text-[11px] font-medium ${
                  isExcerptOverLimit
                    ? "text-red-600"
                    : excerptWordCount >= MAX_EXCERPT_WORDS - 5
                      ? "text-amber-600"
                      : "text-gray-400"
                }`}
              >
                {excerptWordCount} / {MAX_EXCERPT_WORDS} kata
              </span>
            </div>
            <textarea
              ref={excerptRef}
              id="excerpt"
              required
              value={form.excerpt}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, excerpt: e.target.value }))
              }
              rows={2}
              className={`w-full px-3 py-2 text-sm rounded-lg border bg-white focus:outline-none text-gray-800 resize-none overflow-hidden leading-relaxed ${
                isExcerptOverLimit
                  ? "border-red-400 focus:border-red-500"
                  : "border-gray-300 focus:border-teal-500"
              }`}
              placeholder="Ringkasan singkat yang tampil di kartu artikel (maks. 40 kata)"
            />
            {isExcerptOverLimit && (
              <p className="text-[11px] text-red-600 mt-1">
                Ringkasan melebihi batas {MAX_EXCERPT_WORDS} kata. Mohon
                persingkat agar tampilan kartu artikel tetap rapi.
              </p>
            )}
          </div>

          {/* Penulis, Lokasi, Tanggal */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="authorName"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Penulis <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="authorName"
                required
                value={form.authorName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, authorName: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800"
                placeholder="Nama penulis asli / redaksi"
              />
            </div>

            <div>
              <label
                htmlFor="location"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Lokasi
              </label>
              <input
                type="text"
                id="location"
                value={form.location}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, location: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800"
                placeholder="Contoh: Bekasi, Jakarta, Nasional"
              />
            </div>

            <div>
              <label
                htmlFor="publishedAt"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Tanggal Ditulis / Publikasi
              </label>
              <input
                type="date"
                id="publishedAt"
                value={form.publishedAt}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, publishedAt: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800"
              />
            </div>
          </div>

          {/* Sumber / Referensi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="sourceName"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Sumber / Referensi{" "}
                <span className="text-gray-400 font-normal">(opsional)</span>
              </label>
              <input
                type="text"
                id="sourceName"
                value={form.sourceName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sourceName: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800"
                placeholder="Contoh: Kompas.com, KLHK, National Geographic"
              />
            </div>

            <div>
              <label
                htmlFor="sourceUrl"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                URL Referensi{" "}
                <span className="text-gray-400 font-normal">(opsional)</span>
              </label>
              <input
                type="url"
                id="sourceUrl"
                value={form.sourceUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sourceUrl: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800"
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Kategori & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="categories"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Kategori
              </label>
              <select
                id="categories"
                value={form.categoryId || ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    categoryId: e.target.value || null,
                  }))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800 cursor-pointer"
              >
                <option value="">Pilih Kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="status"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Status Artikel
              </label>
              <select
                id="status"
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.value as
                      | "DRAFT"
                      | "PUBLISHED"
                      | "ARCHIVED",
                  }))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800 cursor-pointer"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </div>

          {/* Gambar & Tags */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">
                Gambar Artikel
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-3.5 bg-gray-50 flex items-center gap-3.5">
                {imagePreview ? (
                  <div className="relative shrink-0">
                    <div className="h-16 w-16 rounded-lg overflow-hidden border bg-white">
                      <ImageWithFallback
                        src={imagePreview}
                        alt="Preview"
                        width={64}
                        height={64}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {form.image && (
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null);
                          setForm((prev) => ({ ...prev, image: "" }));
                        }}
                        className="cursor-pointer absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        aria-label="Hapus gambar"
                      >
                        <FiX className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="h-16 w-16 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <FiImage className="h-5 w-5 text-gray-400" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <label className="cursor-pointer inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg text-white bg-teal-600 hover:bg-teal-700">
                    <FiImage className="h-3.5 w-3.5 mr-1.5" />
                    {isUploading ? "Mengupload..." : "Upload Gambar"}
                    <input
                      type="file"
                      className="sr-only"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleImageChange}
                      disabled={isUploading || isSubmitting}
                    />
                  </label>
                  <p className="text-[11px] text-gray-400 mt-1 truncate">
                    {form.image ? form.image : "JPG, PNG, WebP, GIF (maks 5MB)"}
                  </p>
                </div>
              </div>
              <input
                type="text"
                value={form.mainImageCaption}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    mainImageCaption: e.target.value,
                  }))
                }
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800"
                placeholder="Keterangan / kredit gambar (opsional)"
              />
            </div>

            <div>
              <label
                htmlFor="tags"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Tags
              </label>
              <input
                type="text"
                id="tags"
                value={form.tags.join(", ")}
                onChange={handleTagsChange}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-teal-500 text-gray-800"
                placeholder="informasi, wawasan, berita (pisahkan dengan koma)"
              />
              {form.tags.some((t) => t.trim()) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {form.tags
                    .filter((tag) => tag.trim())
                    .map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200"
                      >
                        #{tag}
                      </span>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Konten Artikel */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-gray-700">
                Konten Artikel
              </label>
              <span className="text-[11px] text-gray-400">
                Gunakan tombol Indent di toolbar atau tombol Tab untuk paragraf
                menjorok
              </span>
            </div>
            <div className="rounded-lg border border-gray-300 overflow-hidden bg-white">
              <ReactQuill
                theme="snow"
                value={form.content}
                onChange={(content: string) =>
                  setForm((prev) => ({ ...prev, content }))
                }
                modules={modules}
                formats={formats}
                className="h-60 mb-10"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-gray-100">
            <Link
              href="/admin/article"
              className="px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting || isUploading || isExcerptOverLimit}
              className="cursor-pointer inline-flex items-center px-4 py-2 text-xs sm:text-sm font-medium rounded-xl text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <FiLoader className="animate-spin -ml-0.5 mr-2 h-4 w-4" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FiSave className="-ml-0.5 mr-2 h-4 w-4" />
                  {mode === "edit" ? "Simpan Perubahan" : "Simpan Artikel"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
