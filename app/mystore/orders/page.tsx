// app/mystore/orders/page.tsx
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  FiSearch,
  FiPackage,
  FiAlertTriangle,
  FiInbox,
  FiRefreshCw,
  FiTruck,
  FiCreditCard,
  FiUser,
  FiChevronRight,
  FiCheck,
  FiTrash2,
} from "react-icons/fi";
import type { SellerOrderListItem } from "@/types";
import { formatOrderId } from "@/lib/orders";
import { showToast } from "@/app/components/CustomToast";
import ConfirmDeleteDialog from "@/app/admin/components/ConfirmDeleteDialog";

const ORDER_STATUS = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

type OrderStatusType = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

const STATUS_TABS: { value: OrderStatusType | "all"; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: ORDER_STATUS.PENDING, label: "Menunggu" },
  { value: ORDER_STATUS.PROCESSING, label: "Diproses" },
  { value: ORDER_STATUS.SHIPPED, label: "Dikirim" },
  { value: ORDER_STATUS.DELIVERED, label: "Terkirim" },
  { value: ORDER_STATUS.COMPLETED, label: "Selesai" },
  { value: ORDER_STATUS.CANCELLED, label: "Dibatalkan" },
];

const ORDER_STATUS_META: Record<string, { label: string; badgeClass: string }> = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  PROCESSING: {
    label: "Diproses / Dikemas",
    badgeClass: "bg-blue-100 text-blue-800",
  },
  SHIPPED: {
    label: "Sedang Dikirim",
    badgeClass: "bg-teal-100 text-teal-800",
  },
  DELIVERED: {
    label: "Terkirim",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
  COMPLETED: {
    label: "Selesai",
    badgeClass: "bg-green-100 text-green-800",
  },
  CANCELLED: {
    label: "Dibatalkan",
    badgeClass: "bg-red-100 text-red-800",
  },
  REFUNDED: {
    label: "Dikembalikan",
    badgeClass: "bg-gray-100 text-gray-700",
  },
};

const PAYMENT_STATUS_BADGE: Record<string, string> = {
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  UNPAID: "bg-amber-50 text-amber-700 border-amber-200",
  PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
  REFUNDED: "bg-gray-50 text-gray-600 border-gray-200",
};

const QUICK_NEXT_ACTION: Record<
  string,
  { nextStatus: OrderStatusType; label: string }
> = {
  PENDING: { nextStatus: "PROCESSING", label: "Terima & Proses" },
  PROCESSING: { nextStatus: "SHIPPED", label: "Tandai Dikirim" },
  SHIPPED: { nextStatus: "DELIVERED", label: "Tandai Terkirim" },
  DELIVERED: { nextStatus: "COMPLETED", label: "Selesaikan" },
};

const POLL_INTERVAL_MS = 15_000;

export default function MyOrdersPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [orders, setOrders] = useState<SellerOrderListItem[]>([]);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<OrderStatusType | "all">(
    "all"
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;
  const initializedFromQuery = useRef(false);

  // Baca filter awal dari query URL (?status=PENDING) tanpa memblokir prerender
  useEffect(() => {
    if (initializedFromQuery.current || typeof window === "undefined") return;
    initializedFromQuery.current = true;
    const raw = new URLSearchParams(window.location.search).get("status");
    if (!raw) return;
    const upper = raw.toUpperCase();
    if (Object.values(ORDER_STATUS).includes(upper as OrderStatusType)) {
      setFilterStatus(upper as OrderStatusType);
    }
  }, []);

  const fetchData = useCallback(
    async (pageToFetch = 1, silent = false) => {
      if (sessionStatus !== "authenticated" || !session?.user?.id) {
        if (sessionStatus === "unauthenticated") {
          setError("Anda harus login sebagai penjual.");
          setIsLoading(false);
        }
        return;
      }

      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
        setError(null);
      }

      const queryParams = new URLSearchParams({
        status: filterStatus,
        search: searchTerm,
        page: pageToFetch.toString(),
        limit: itemsPerPage.toString(),
      });

      try {
        const res = await fetch(
          `/api/mystore/orders?${queryParams.toString()}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error || "Gagal memuat daftar pesanan.");
        }
        const result = await res.json();
        if (!result || !Array.isArray(result.data) || !result.pagination) {
          throw new Error("Format data pesanan tidak sesuai dari API.");
        }
        setOrders(result.data);
        if (result.statusCounts) {
          setStatusCounts(result.statusCounts);
        }
        setCurrentPage(result.pagination.page);
        setTotalPages(result.pagination.totalPages);
        setError(null);
      } catch (err: unknown) {
        if (!silent) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
          setOrders([]);
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [sessionStatus, session?.user?.id, filterStatus, searchTerm, itemsPerPage]
  );

  // Debounce pencarian & perubahan filter
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(1, false);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchData]);

  // Silent real-time polling setiap 15 detik & saat tab kembali aktif
  useEffect(() => {
    if (sessionStatus !== "authenticated") return;

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchData(currentPage, true);
      }
    }, POLL_INTERVAL_MS);

    const handleVisible = () => {
      if (document.visibilityState === "visible") {
        fetchData(currentPage, true);
      }
    };
    document.addEventListener("visibilitychange", handleVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [sessionStatus, currentPage, fetchData]);

  const handleQuickStatusUpdate = async (
    orderId: string,
    nextStatus: OrderStatusType,
    actionLabel: string
  ) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/mystore/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memperbarui status pesanan.");
      }
      showToast(`Pesanan berhasil diperbarui (${actionLabel}).`, "success");
      await fetchData(currentPage, true);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memperbarui pesanan.",
        "error"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/mystore/orders/${deleteTargetId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus pesanan.");
      }
      showToast("Pesanan dibatalkan berhasil dihapus.", "success");
      await fetchData(currentPage, true);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus pesanan.",
        "error"
      );
    } finally {
      setIsDeleting(false);
      setDeleteTargetId(null);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      setCurrentPage(newPage);
      fetchData(newPage, false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
            <FiPackage className="text-teal-600" />
            <span>Pesanan Masuk</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola pesanan pembeli, pantau status bayar, dan perbarui progres pengiriman.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchData(currentPage, true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-60 transition-colors"
          >
            <FiRefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-teal-600" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs + Pencarian */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = filterStatus === tab.value;
            const count = statusCounts[tab.value] ?? 0;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilterStatus(tab.value)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? "bg-teal-600 text-white"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <span>{tab.label}</span>
                {count > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                      active
                        ? "bg-white/20 text-white"
                        : tab.value === "PENDING"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <FiSearch className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari ID pesanan, nama/email pembeli, atau nama produk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {/* Daftar Pesanan (Card Layout — 0% scroll horizontal) */}
      {isLoading && orders.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse space-y-3"
            >
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="flex gap-3">
                <div className="w-16 h-16 bg-gray-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-red-100 p-8 text-center text-red-600">
          <FiAlertTriangle className="mx-auto w-8 h-8 mb-2" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 py-14 px-6 text-center text-gray-500">
          <FiInbox className="mx-auto w-10 h-10 text-gray-300 mb-2" />
          <p className="text-sm font-medium text-gray-700">
            Belum ada pesanan pada kategori ini.
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Pesanan masuk dari pembeli akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const orderMeta =
              ORDER_STATUS_META[order.status] || ORDER_STATUS_META.PENDING;
            const paymentBadgeClass =
              PAYMENT_STATUS_BADGE[order.paymentStatus] ||
              PAYMENT_STATUS_BADGE.PENDING;
            const quickAction = QUICK_NEXT_ACTION[order.status];
            const isUpdating = updatingOrderId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-100 hover:border-teal-200 shadow-[0_2px_10px_rgba(0,0,0,0.03)] p-4 transition-colors space-y-3"
              >
                {/* Header Card: ID, Tanggal, Pembeli | Badge Status Pesanan & Status Bayar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-100">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-500">
                    <Link
                      href={`/mystore/orders/${order.id}`}
                      className="font-semibold text-teal-700 hover:underline"
                    >
                      {formatOrderId(order.id)}
                    </Link>
                    <span className="text-gray-300">•</span>
                    <span>
                      {new Date(order.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="text-gray-300">•</span>
                    <span className="inline-flex items-center gap-1 text-gray-700 font-medium">
                      <FiUser className="w-3 h-3 text-gray-400" />
                      {order.customerName}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full ${orderMeta.badgeClass}`}
                    >
                      {orderMeta.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium rounded-full border ${paymentBadgeClass}`}
                    >
                      <FiCreditCard className="w-3 h-3" />
                      {order.paymentStatusLabel || order.paymentStatus}
                    </span>
                    {order.status.toUpperCase() === "CANCELLED" && (
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(order.id)}
                        title="Hapus pesanan dibatalkan"
                        aria-label="Hapus pesanan dibatalkan"
                        className="cursor-pointer p-0.5 ml-0.5 text-gray-400 hover:text-red-500 transition-colors bg-transparent border-0 outline-none"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Body Card: Thumbnail + Produk + Total + Aksi */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="relative w-16 h-16 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 flex-shrink-0">
                      <Image
                        src={
                          order.firstProductImage ||
                          "/images/placeholder-product.svg"
                        }
                        alt={order.firstProductTitle || "Produk"}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                        {order.firstProductTitle || "Produk Pesanan"}
                      </p>
                      <p className="text-xs text-gray-500">
                        Total {order.itemCount} barang
                      </p>
                      {order.deliveryEstimate &&
                        order.status !== "COMPLETED" &&
                        order.status !== "CANCELLED" && (
                          <p className="inline-flex items-center gap-1 text-[11px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md font-medium">
                            <FiTruck className="w-3 h-3" />
                            <span>
                              {order.deliveryEstimate.estimatedRange} (
                              {order.deliveryEstimate.label})
                            </span>
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col items-center sm:items-end justify-between gap-2 pt-2.5 sm:pt-0 border-t sm:border-t-0 sm:border-l border-gray-100 sm:pl-4 flex-shrink-0">
                    <div className="sm:text-right">
                      <p className="text-[11px] text-gray-500">Total Pesanan</p>
                      <p className="text-sm font-bold text-gray-900">
                        Rp {order.totalAmount.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {quickAction && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            handleQuickStatusUpdate(
                              order.id,
                              quickAction.nextStatus,
                              quickAction.label
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded-lg disabled:opacity-60 transition-colors"
                        >
                          <FiCheck className="w-3.5 h-3.5" />
                          <span>
                            {isUpdating ? "Memproses..." : quickAction.label}
                          </span>
                        </button>
                      )}
                      <Link
                        href={`/mystore/orders/${order.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 hover:border-teal-500 text-gray-700 hover:text-teal-700 text-xs font-medium rounded-lg transition-colors"
                      >
                        <span>Detail</span>
                        <FiChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && !isLoading && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-100 text-xs">
          <span className="text-gray-600">
            Halaman <strong className="text-gray-900">{currentPage}</strong> dari{" "}
            <strong className="text-gray-900">{totalPages}</strong>
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 border border-gray-200 rounded-lg font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-3 py-1.5 border border-gray-200 rounded-lg font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      )}

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteTargetId)}
        title="Hapus Pesanan?"
        itemType="pesanan dibatalkan"
        itemName={deleteTargetId ? formatOrderId(deleteTargetId) : null}
        isDeleting={isDeleting}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
