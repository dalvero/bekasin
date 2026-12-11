// app/mystore/listings/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiEyeOff,
  FiSearch,
  FiFilter,
} from "react-icons/fi";
import type { ProductListItemDataForSeller } from "@/types";
import { showToast } from "@/app/components/CustomToast";
import ConfirmDeleteDialog from "@/app/admin/components/ConfirmDeleteDialog";

const SkeletonRow = () => (
  <tr className="animate-pulse">
    {" "}
    <td className="px-6 py-4">
      <div className="h-10 w-10 bg-gray-200 rounded"></div>
    </td>{" "}
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-3 bg-gray-200 rounded w-1/2 mt-1"></div>
    </td>{" "}
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-20"></div>
    </td>{" "}
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-12"></div>
    </td>{" "}
    <td className="px-6 py-4">
      <div className="h-6 w-12 bg-gray-200 rounded-full"></div>
    </td>{" "}
    <td className="px-6 py-4 space-x-2">
      <div className="inline-block h-5 w-5 bg-gray-200 rounded"></div>
      <div className="inline-block h-5 w-5 bg-gray-200 rounded"></div>
      <div className="inline-block h-5 w-5 bg-gray-200 rounded"></div>
    </td>{" "}
  </tr>
);

export default function MyListingsPage() {
  const { data: session, status } = useSession();
  const [products, setProducts] = useState<ProductListItemDataForSeller[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "published" | "draft" | "sold"
  >("all");
  const [deleteTarget, setDeleteTarget] =
    useState<ProductListItemDataForSeller | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage] = useState(10);

  const fetchData = useCallback(
    async (pageToFetch: number = 1) => {
      setIsLoading(true);
      setError(null);

      if (status !== "authenticated" || !session?.user?.id) {
        if (status === "unauthenticated") {
          setError("Anda harus login untuk melihat produk Anda.");
          setIsLoading(false);
        }
        return;
      }

      const queryParams = new URLSearchParams({
        sellerId: session.user.id,
        status: filterStatus,
        search: searchTerm,
        page: pageToFetch.toString(),
        limit: itemsPerPage.toString(),
      });

      try {
        const res = await fetch(
          `/api/mystore/listings?${queryParams.toString()}`
        );
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Gagal memuat daftar produk.");
        }
        const result = await res.json();

        if (!result || !Array.isArray(result.data) || !result.pagination) {
          throw new Error("Format data tidak sesuai dari API.");
        }

        setProducts(result.data);
        setCurrentPage(result.pagination.page);
        setTotalPages(result.pagination.totalPages);
      } catch (err: unknown) {
        const error = err as Error;
        setError(error.message || "Terjadi kesalahan.");
        console.error("Fetch listings error:", error);
        setProducts([]);
        setTotalPages(1);
        setCurrentPage(1);
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user?.id, status, filterStatus, searchTerm, itemsPerPage]
  );

  useEffect(() => {
    if (status === "authenticated") {
      fetchData(currentPage);
    } else if (status === "loading") {
      setIsLoading(true);
    }
  }, [status, currentPage, fetchData]);
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (status === "authenticated") {
        setCurrentPage(1);
        fetchData(1);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, status]);

  useEffect(() => {
    if (status === "authenticated") {
      setCurrentPage(1);
      fetchData(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus, status]);

  const handleTogglePublish = async (
    productId: string,
    currentStatus: boolean
  ) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/mystore/listings/${productId}/publish`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !currentStatus }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Gagal mengubah status publikasi.");
      }
      const result = await res.json();
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, isPublished: result.product.isPublished }
            : p
        )
      );
      showToast("Status publikasi berhasil diubah!", "success");
    } catch (err: unknown) {
      const error = err as Error;
      const msg = error.message || "Gagal mengubah status publikasi.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId) || null;
    setDeleteTarget(target);
  };

  const confirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/mystore/listings/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Gagal menghapus produk.");
      }
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast("Produk berhasil dihapus!", "success");
      if (products.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      }
    } catch (err: unknown) {
      const error = err as Error;
      const msg = error.message || "Gagal menghapus produk.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-lg sm:text-xl font-bold text-gray-900">Produk Saya</h1>
        <Link
          href="/mystore/listings/new"
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none"
        >
          <FiPlus className="-ml-1 mr-2 h-5 w-5" /> Tambah Produk Baru
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Cari produk (nama)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:outline-none focus:border-teal-600 sm:text-sm"
          />
        </div>
        <div className="relative flex-shrink-0 w-full md:w-48">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiFilter className="h-5 w-5 text-gray-400" />
          </div>
          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as typeof filterStatus)
            }
            className="block w-full pl-10 pr-8 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:border-teal-600 sm:text-sm appearance-none"
          >
            <option value="all">Semua Status</option>
            <option value="published">Dipublish</option>
            <option value="draft">Draft</option>
            <option value="sold">Terjual</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg
              className="fill-current h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
            >
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Gambar
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Nama Produk
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Harga
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Stok
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && products.length === 0 ? (
                Array(itemsPerPage)
                  .fill(0)
                  .map((_, i) => <SkeletonRow key={`skeleton-${i}`} />)
              ) : error ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-10 px-6 text-red-600"
                  >
                    {error}
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-10 px-6 text-gray-500"
                  >
                    Tidak ada produk ditemukan.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr
                    key={product.id}
                    className={isLoading ? "opacity-50" : ""}
                  >
                    {" "}
                    <td className="px-6 py-4">
                      <div className="flex-shrink-0 h-10 w-10 relative">
                        <Image
                          src={
                            product.images?.[0]?.url ||
                            "/images/placeholder-product.svg"
                          }
                          alt={product.title}
                          fill
                          sizes="40px"
                          className="object-cover rounded"
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 hover:text-teal-600 transition line-clamp-2">
                        <Link href={`/mystore/listings/${product.id}`}>
                          {product.title}
                        </Link>
                      </div>
                      <div className="text-xs text-gray-500 capitalize">
                        {product.condition.replace(/_/g, " ").toLowerCase()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                      Rp {product.price.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.stock}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {product.isSold ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                          Terjual
                        </span>
                      ) : product.isPublished ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Dipublish
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleTogglePublish(product.id, product.isPublished)
                          }
                          disabled={product.isSold || isLoading}
                          title={
                            product.isSold
                              ? "Sudah terjual"
                              : product.isPublished
                                ? "Batalkan Publikasi"
                                : "Publikasikan"
                          }
                          className={`inline-flex items-center justify-center p-1.5 rounded-lg text-gray-500 hover:text-white transition ${
                            product.isSold || isLoading
                              ? "cursor-not-allowed opacity-50"
                              : product.isPublished
                                ? "cursor-pointer hover:bg-yellow-500"
                                : "cursor-pointer hover:bg-green-500"
                          }`}
                        >
                          {product.isPublished ? (
                            <FiEyeOff size={16} />
                          ) : (
                            <FiEye size={16} />
                          )}
                        </button>
                        <Link
                          href={`/mystore/listings/${product.id}/edit`}
                          title="Edit Produk"
                          className={`inline-flex items-center justify-center p-1.5 rounded-lg text-teal-600 hover:text-white hover:bg-teal-500 transition ${
                            isLoading ? "pointer-events-none opacity-50" : "cursor-pointer"
                          }`}
                          aria-disabled={isLoading}
                        >
                          <FiEdit size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          disabled={isLoading}
                          title="Hapus Produk"
                          className={`inline-flex items-center justify-center p-1.5 rounded-lg text-red-600 hover:text-white hover:bg-red-500 transition ${
                            isLoading ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                          }`}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!isLoading && totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage <= 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {" "}
                Previous{" "}
              </button>
              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage >= totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {" "}
                Next{" "}
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Halaman <span className="font-medium">{currentPage}</span>{" "}
                  dari <span className="font-medium">{totalPages}</span>
                </p>
              </div>
              <div>
                <nav
                  className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                  aria-label="Pagination"
                >
                  <button
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    disabled={currentPage <= 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Previous</span>
                    <svg
                      className="h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    disabled={currentPage >= totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Next</span>
                    <svg
                      className="h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteProduct}
        title="Hapus Produk"
        itemType="produk"
        itemName={deleteTarget?.title}
        isDeleting={isDeleting}
      />
    </div>
  );
}
