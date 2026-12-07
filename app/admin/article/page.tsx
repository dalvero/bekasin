"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FiEdit2,
  FiTrash2,
  FiEye,
  FiPlus,
  FiImage,
  FiLoader,
  FiInbox,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import Link from "next/link";
import { useSession } from "next-auth/react";
import ImageWithFallback from "@/app/components/ImageWithFallback";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  mainImageUrl: string | null;
  authorName: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const STATUS_COLORS: Record<Article["status"], string> = {
  DRAFT: "bg-yellow-100 text-yellow-800",
  PUBLISHED: "bg-green-100 text-green-800",
  ARCHIVED: "bg-gray-100 text-gray-800",
};

function StatusBadge({ status }: { status: Article["status"] }) {
  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[status]}`}
    >
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

const ArticleAdminPage = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedArticles = getCache<Article[]>(userId, "admin:articles");

  const [articles, setArticles] = useState<Article[]>(cachedArticles ?? []);
  const [isLoading, setIsLoading] = useState(!cachedArticles);

  const fetchArticles = async (silent = false) => {
    try {
      const response = await fetch("/api/admin/article");
      if (!response.ok) throw new Error("Failed to fetch articles");
      const data = await response.json();
      const next: Article[] = data.articles || [];
      setArticles(next);
      setCache<Article[]>(userId, "admin:articles", next);
    } catch (error) {
      console.error("Error fetching articles:", error);
      if (!silent) toast.error("Gagal memuat artikel");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    const existing = getCache<Article[]>(userId, "admin:articles");
    if (existing) {
      setArticles(existing);
      setIsLoading(false);
    }
    fetchArticles(Boolean(existing));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus artikel ini?"))
      return;

    try {
      const response = await fetch(`/api/admin/article/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Gagal menghapus artikel");

      toast.success("Artikel berhasil dihapus");
      fetchArticles(true);
    } catch (error) {
      console.error("Error deleting article:", error);
      toast.error("Gagal menghapus artikel");
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Belum dipublikasikan";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 text-center">
        <FiLoader className="animate-spin mx-auto text-2xl text-teal-600" />
        <p className="mt-2 text-sm text-gray-600">Memuat daftar artikel...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">
            Kelola Artikel
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Tulis, edit, dan kelola artikel edukasi Bekasin
          </p>
        </div>
        <Link
          href="/admin/add-article"
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium text-white bg-teal-600 hover:bg-teal-700"
        >
          <FiPlus className="-ml-1 mr-2 h-4 w-4" />
          Tambah Artikel
        </Link>
      </div>

      {articles.length === 0 ? (
        <div className="text-center py-8 sm:py-12 bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <FiInbox className="mx-auto text-4xl sm:text-5xl text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm sm:text-base px-4">
            Belum ada artikel yang dibuat saat ini.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">

          <div className="block sm:hidden">
            <div className="space-y-4">
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="bg-white border rounded-lg p-4 shadow-sm"
                >
                  <div className="flex items-start space-x-3">
                    {article.mainImageUrl ? (
                      <ImageWithFallback
                        src={article.mainImageUrl}
                        alt={article.title}
                        width={60}
                        height={60}
                        className="h-15 w-15 rounded-md object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="h-15 w-15 rounded-md bg-gray-200 flex items-center justify-center flex-shrink-0">
                        <FiImage className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {article.title}
                        </h3>
                        <StatusBadge status={article.status} />
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        by {article.authorName}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatDate(article.publishedAt)}
                      </p>
                      <div className="flex space-x-3 mt-3">
                        {article.status === "PUBLISHED" ? (
                          <button
                            onClick={() =>
                              router.push(`/article/${article.slug}`)
                            }
                            className="text-blue-600 hover:text-blue-900 p-2"
                            title="View"
                          >
                            <FiEye className="h-5 w-5" />
                          </button>
                        ) : (
                          <button
                            disabled
                            className="text-gray-300 cursor-not-allowed p-2"
                            title="Article must be published to view"
                          >
                            <FiEye className="h-5 w-5" />
                          </button>
                        )}
                        <button
                          onClick={() =>
                            router.push(`/admin/article/edit/${article.id}`)
                          }
                          className="text-indigo-600 hover:text-indigo-900 p-2"
                          title="Edit"
                        >
                          <FiEdit2 className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(article.id)}
                          className="text-red-600 hover:text-red-900 p-2"
                          title="Delete"
                        >
                          <FiTrash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden sm:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Artikel
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Tanggal Publikasi
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {articles.map((article) => (
                    <tr
                      key={article.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {article.mainImageUrl ? (
                            <ImageWithFallback
                              src={article.mainImageUrl}
                              alt={article.title}
                              width={40}
                              height={40}
                              className="h-10 w-10 rounded-md object-cover"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-md bg-gray-200 flex items-center justify-center">
                              <FiImage className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {article.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              by {article.authorName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={article.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(article.publishedAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          {article.status === "PUBLISHED" ? (
                            <button
                              onClick={() =>
                                router.push(`/article/${article.slug}`)
                              }
                              className="text-blue-600 hover:text-blue-900"
                              title="View"
                            >
                              <FiEye className="h-5 w-5" />
                            </button>
                          ) : (
                            <button
                              disabled
                              className="text-gray-300 cursor-not-allowed"
                              title="Article must be published to view"
                            >
                              <FiEye className="h-5 w-5" />
                            </button>
                          )}
                          <button
                            onClick={() =>
                              router.push(`/admin/article/edit/${article.id}`)
                            }
                            className="text-indigo-600 hover:text-indigo-900"
                            title="Edit"
                          >
                            <FiEdit2 className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(article.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <FiTrash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticleAdminPage;
