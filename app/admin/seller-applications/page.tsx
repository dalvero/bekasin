"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  FiUserCheck,
  FiUserX,
  FiLoader,
  FiRefreshCw,
  FiInbox,
  FiAlertTriangle,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import type { SellerApplicationListItem } from "@/types";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface SellerAppsCache {
  data: SellerApplicationListItem[];
  page: number;
  totalPages: number;
}

export default function SellerApplicationsPage() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const invalidatePrefix = useProfileCacheStore((s) => s.invalidatePrefix);

  const [currentPage, setCurrentPage] = useState(1);
  const cached = getCache<SellerAppsCache>(
    userId,
    `admin:sellers:${currentPage}`
  );
  const [applications, setApplications] = useState<SellerApplicationListItem[]>(
    cached?.data ?? []
  );
  const [isLoading, setIsLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>(
    {}
  );

  const [totalPages, setTotalPages] = useState(cached?.totalPages ?? 1);
  const [itemsPerPage] = useState(10);

  const fetchData = useCallback(
    async (page = 1, silent = false) => {
      if (!silent) setIsLoading(true);
      setError(null);
      try {
        const queryParams = new URLSearchParams({
          page: page.toString(),
          limit: itemsPerPage.toString(),
        });
        const res = await fetch(
          `/api/admin/seller-applications?${queryParams.toString()}`
        );
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Gagal memuat aplikasi seller.");
        }
        const result = await res.json();
        if (!result || !Array.isArray(result.data) || !result.pagination) {
          throw new Error("Format data aplikasi tidak sesuai.");
        }
        setApplications(result.data);
        setCurrentPage(result.pagination.page);
        setTotalPages(result.pagination.totalPages);
        setCache<SellerAppsCache>(userId, `admin:sellers:${page}`, {
          data: result.data,
          page: result.pagination.page,
          totalPages: result.pagination.totalPages,
        });
      } catch (err: unknown) {
        if (!silent) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
        }
      } finally {
        setIsLoading(false);
      }
    },
    [itemsPerPage, userId, setCache]
  );

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role === "ADMIN") {
      const existing = getCache<SellerAppsCache>(
        userId,
        `admin:sellers:${currentPage}`
      );
      if (existing) {
        setApplications(existing.data);
        setTotalPages(existing.totalPages);
        setIsLoading(false);
      }
      fetchData(currentPage, Boolean(existing));
    }
  }, [status, session?.user?.role, userId, currentPage, fetchData, getCache]);

  const handleApprove = async (userId: string, userName: string | null) => {
    if (
      !window.confirm(
        `Apakah Anda yakin ingin menyetujui ${userName || userId} sebagai penjual?`
      )
    )
      return;
    setActionLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      const res = await fetch(
        `/api/admin/seller-applications/${userId}/approve`,
        { method: "PUT" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Gagal menyetujui.");
      toast.success(result.message || "Pengajuan berhasil disetujui!");
      invalidatePrefix("admin:sellers:");
      invalidatePrefix("admin:stats");
      fetchData(currentPage);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal menyetujui.");
    } finally {
      setActionLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  const handleReject = async (userId: string, userName: string | null) => {
    if (
      !window.confirm(
        `Apakah Anda yakin ingin menolak pengajuan dari ${userName || userId}?`
      )
    )
      return;
    setActionLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      const res = await fetch(
        `/api/admin/seller-applications/${userId}/reject`,
        { method: "PUT" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Gagal menolak.");
      toast.success(result.message || "Pengajuan berhasil ditolak!");
      invalidatePrefix("admin:sellers:");
      invalidatePrefix("admin:stats");
      fetchData(currentPage);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal menolak.");
    } finally {
      setActionLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  if (isLoading && applications.length === 0) {
    return (
      <div className="p-4 sm:p-6 text-center">
        <FiLoader className="animate-spin mx-auto text-2xl text-teal-600" />
        <p className="mt-2 text-sm text-gray-600">Memuat daftar pengajuan...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 text-center text-red-600 bg-red-50 rounded-md shadow">
        <FiAlertTriangle className="inline mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-xl font-semibold text-gray-800">
            Aplikasi Penjual
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola pengajuan penjual yang pending
          </p>
        </div>
        <button
          onClick={() => fetchData(currentPage)}
          disabled={isLoading}
          className="self-start sm:self-auto p-2 rounded-md hover:bg-gray-200 text-gray-600 disabled:opacity-50 transition-colors"
          title="Refresh data"
        >
          <FiRefreshCw
            className={`h-5 w-5 ${isLoading ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {applications.length === 0 && !isLoading ? (
        <div className="text-center py-8 sm:py-12 bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <FiInbox className="mx-auto text-4xl sm:text-5xl text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm sm:text-base px-4">
            Tidak ada pengajuan penjual yang menunggu persetujuan saat ini.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="block sm:hidden">
            <div className="divide-y divide-gray-200">
              {applications.map((app) => (
                <div key={app.userId} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {app.userName || "-"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {app.userEmail || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-500">Nama Toko</p>
                      <p className="text-sm text-gray-900">
                        {app.requestedStoreName || (
                          <span className="italic text-gray-400">
                            Tidak ada
                          </span>
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Tanggal Pengajuan</p>
                      <p className="text-sm text-gray-900">
                        {new Date(app.applicationDate).toLocaleDateString(
                          "id-ID",
                          { year: "numeric", month: "short", day: "numeric" }
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button
                      onClick={() => handleApprove(app.userId, app.userName)}
                      disabled={actionLoading[app.userId]}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-green-50 text-green-700 rounded-md hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {actionLoading[app.userId] ? (
                        <FiLoader className="animate-spin h-4 w-4" />
                      ) : (
                        <>
                          <FiUserCheck className="h-4 w-4 mr-2" />
                          Setujui
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleReject(app.userId, app.userName)}
                      disabled={actionLoading[app.userId]}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-red-50 text-red-700 rounded-md hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {actionLoading[app.userId] ? (
                        <FiLoader className="animate-spin h-4 w-4" />
                      ) : (
                        <>
                          <FiUserX className="h-4 w-4 mr-2" />
                          Tolak
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nama User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nama Toko
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {applications.map((app) => (
                  <tr key={app.userId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {app.userName || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {app.userEmail || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {app.requestedStoreName || (
                        <span className="italic text-gray-400">Tidak ada</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(app.applicationDate).toLocaleDateString(
                        "id-ID",
                        { year: "numeric", month: "short", day: "numeric" }
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() =>
                            handleApprove(app.userId, app.userName)
                          }
                          disabled={actionLoading[app.userId]}
                          className="text-green-600 hover:text-green-900 disabled:opacity-50 disabled:cursor-not-allowed p-1 rounded hover:bg-green-50 transition-colors"
                          title="Setujui"
                        >
                          {actionLoading[app.userId] ? (
                            <FiLoader className="animate-spin h-4 w-4" />
                          ) : (
                            <FiUserCheck className="h-5 w-5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleReject(app.userId, app.userName)}
                          disabled={actionLoading[app.userId]}
                          className="text-red-600 hover:text-red-900 disabled:opacity-50 disabled:cursor-not-allowed p-1 rounded hover:bg-red-50 transition-colors"
                          title="Tolak"
                        >
                          {actionLoading[app.userId] ? (
                            <FiLoader className="animate-spin h-4 w-4" />
                          ) : (
                            <FiUserX className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between items-center">
                <div className="hidden sm:block">
                  <p className="text-sm text-gray-700">
                    Halaman <span className="font-medium">{currentPage}</span>{" "}
                    dari <span className="font-medium">{totalPages}</span>
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage <= 1}
                    className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-500 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline ml-1">Sebelumnya</span>
                  </button>

                  <div className="flex items-center space-x-1">
                    {(() => {
                      const windowSize = Math.min(5, totalPages);
                      const half = Math.floor(windowSize / 2);
                      const startPage = Math.max(
                        1,
                        Math.min(currentPage - half, totalPages - windowSize + 1)
                      );
                      return Array.from({ length: windowSize }, (_, i) => {
                        const pageNum = startPage + i;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`cursor-pointer px-3 py-2 text-sm font-medium rounded-md ${
                              currentPage === pageNum
                                ? "bg-teal-600 text-white"
                                : "bg-white text-gray-700 hover:bg-gray-50"
                            } border border-gray-300`}
                          >
                            {pageNum}
                          </button>
                        );
                      });
                    })()}
                  </div>

                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage >= totalPages}
                    className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-500 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="hidden sm:inline mr-1">Selanjutnya</span>
                    <FiChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
