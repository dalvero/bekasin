// app/profile/orders/page.tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FiLoader,
  FiSearch,
  FiCalendar,
  FiPackage,
  FiShoppingBag,
  FiTruck,
  FiChevronRight,
  FiTrash2,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import ConfirmDeleteDialog from "@/app/admin/components/ConfirmDeleteDialog";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";
import { DeliveryEstimate, formatOrderId } from "@/lib/orders";

const formatOrderDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

interface Order {
  id: string;
  createdAt: string;
  status: string;
  totalAmount: number;
  storeName?: string;
  deliveryEstimate?: DeliveryEstimate;
  items: {
    id: string;
    name: string;
    image?: string | null;
    quantity: number;
    price: number;
  }[];
}

const STATUS_META: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Menunggu", className: "bg-yellow-100 text-yellow-800" },
  PROCESSING: { label: "Diproses", className: "bg-blue-100 text-blue-800" },
  SHIPPED: { label: "Dikirim", className: "bg-teal-100 text-teal-800" },
  DELIVERED: { label: "Terkirim", className: "bg-emerald-100 text-emerald-800" },
  COMPLETED: { label: "Selesai", className: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Dibatalkan", className: "bg-red-100 text-red-800" },
  REFUNDED: { label: "Dikembalikan", className: "bg-gray-100 text-gray-700" },
};

export default function OrdersPage() {
  const { data: session, status } = useSession({ required: true });
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedOrders = getCache<Order[]>(userId, "orders");

  const [orders, setOrders] = useState<Order[]>(cachedOrders ?? []);
  const [isLoading, setIsLoading] = useState(!cachedOrders);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const ordersPerPage = 10;

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/orders/${deleteTargetId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus pesanan.");
      }
      setOrders((prev) => {
        const next = prev.filter((o) => o.id !== deleteTargetId);
        setCache<Order[]>(userId, "orders", next);
        return next;
      });
      toast.success("Pesanan dibatalkan berhasil dihapus.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus pesanan."
      );
    } finally {
      setIsDeleting(false);
      setDeleteTargetId(null);
    }
  };

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;

    const existing = getCache<Order[]>(userId, "orders");
    if (existing) {
      setOrders(existing);
      setIsLoading(false);
    }

    const controller = new AbortController();
    const fetchOrders = async () => {
      if (!existing) setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/orders/me", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Gagal mengambil data pesanan");
        }

        const data = await response.json();
        const nextOrders: Order[] = data.orders || [];
        setOrders(nextOrders);
        setCache<Order[]>(userId, "orders", nextOrders);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (!existing) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan");
        }
        console.error("Error fetching orders:", err);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchOrders();
    return () => controller.abort();
  }, [status, userId, getCache, setCache]);

  const filteredOrders = orders.filter((order) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      order.id.toLowerCase().includes(query) ||
      order.items.some((item) => item.name.toLowerCase().includes(query));
    const normalizedStatus = order.status.toUpperCase();
    const matchesStatus =
      statusFilter === "ALL" || normalizedStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(
    indexOfFirstOrder,
    indexOfLastOrder
  );
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  const getStatusBadge = (rawStatus: string) => {
    const meta = STATUS_META[rawStatus.toUpperCase()];
    return (
      meta ?? {
        label: rawStatus,
        className: "bg-gray-100 text-gray-800",
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-[45vh] flex items-center justify-center">
        <div className="flex items-center space-x-2 text-teal-600 text-sm">
          <FiLoader className="animate-spin text-xl" />
          <span>Memuat riwayat pesanan...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[45vh] flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-sm font-semibold">Gagal memuat data</p>
          <p className="text-xs mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-gray-100">
        <div>
          <h1 className="text-lg font-bold text-gray-800">Riwayat Pesanan</h1>
          <p className="text-xs text-gray-500">
            Pantau status dan detail transaksi Anda
          </p>
        </div>

        {/* Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Cari ID atau produk..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full sm:w-52 pl-8 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-xs sm:text-sm"
            />
            <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-auto border border-gray-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:border-teal-500 text-xs sm:text-sm bg-white"
          >
            <option value="ALL">Semua Status</option>
            <option value="PENDING">Menunggu</option>
            <option value="PROCESSING">Diproses</option>
            <option value="SHIPPED">Dikirim</option>
            <option value="DELIVERED">Terkirim</option>
            <option value="COMPLETED">Selesai</option>
            <option value="CANCELLED">Dibatalkan</option>
          </select>
        </div>
      </div>

      {/* Daftar Pesanan */}
      {currentOrders.length === 0 ? (
        <div className="text-center py-10 rounded-lg border border-dashed border-gray-200">
          <FiPackage className="mx-auto h-9 w-9 text-gray-300" />
          <h3 className="mt-2 text-sm font-medium text-gray-800">
            Tidak ada pesanan
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            {searchTerm || statusFilter !== "ALL"
              ? "Tidak ada pesanan yang sesuai dengan filter"
              : "Anda belum memiliki riwayat pesanan"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {currentOrders.map((order) => {
            const badge = getStatusBadge(order.status);
            const firstItem = order.items[0];
            const extraItemsCount = Math.max(0, order.items.length - 1);
            const normalizedStatus = order.status.toUpperCase();
            const showEstimate =
              Boolean(order.deliveryEstimate) &&
              normalizedStatus !== "COMPLETED" &&
              normalizedStatus !== "CANCELLED" &&
              normalizedStatus !== "REFUNDED";

            return (
              <div
                key={order.id}
                className="bg-white rounded-xl border border-gray-200 hover:border-teal-300 transition-colors p-4 space-y-3"
              >
                {/* Header Card */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-100">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-600 min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-gray-800 truncate">
                      <FiShoppingBag className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                      {order.storeName || "Toko Bekasin"}
                    </span>
                    <span className="text-gray-300">•</span>
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      <FiCalendar className="w-3 h-3" />
                      {formatOrderDate(order.createdAt)}
                    </span>
                    <span className="text-gray-300 hidden sm:inline">•</span>
                    <span className="text-teal-700 font-medium hidden sm:inline">
                      {formatOrderId(order.id)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    {normalizedStatus === "CANCELLED" && (
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(order.id)}
                        title="Hapus pesanan dibatalkan"
                        aria-label="Hapus pesanan dibatalkan"
                        className="cursor-pointer p-0.5 text-gray-400 hover:text-red-500 transition-colors bg-transparent border-0 outline-none"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Body Card: Gambar Produk + Info + Estimasi */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="relative w-16 h-16 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 flex-shrink-0">
                      <Image
                        src={
                          firstItem?.image || "/images/placeholder-product.svg"
                        }
                        alt={firstItem?.name || "Produk pesanan"}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                        {firstItem?.name || "Produk Pesanan"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {firstItem
                          ? `${firstItem.quantity} barang × Rp ${firstItem.price.toLocaleString("id-ID")}`
                          : ""}
                        {extraItemsCount > 0 && (
                          <span className="ml-1.5 text-teal-700 font-medium">
                            +{extraItemsCount} produk lainnya
                          </span>
                        )}
                      </p>
                      {showEstimate && order.deliveryEstimate && (
                        <p className="inline-flex items-center gap-1 text-[11px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md font-medium">
                          <FiTruck className="w-3 h-3 flex-shrink-0" />
                          <span>
                            {order.deliveryEstimate.estimatedRange} (
                            {order.deliveryEstimate.label})
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Total & Tombol Detail */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2.5 sm:pt-0 border-t sm:border-t-0 sm:border-l border-gray-100 sm:pl-4 flex-shrink-0">
                    <div className="sm:text-right">
                      <p className="text-[11px] text-gray-500">Total Belanja</p>
                      <p className="text-sm font-bold text-gray-900">
                        Rp {order.totalAmount.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <Link
                      href={`/profile/orders/${order.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-600 text-white text-xs font-medium rounded-lg hover:bg-teal-700 transition-colors"
                    >
                      <span>Lihat Detail</span>
                      <FiChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pt-2 flex items-center justify-between text-xs">
          <span className="text-gray-600">
            Halaman {currentPage} dari {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="cursor-pointer px-3 py-1.5 border border-gray-300 rounded-md font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="cursor-pointer px-3 py-1.5 border border-gray-300 rounded-md font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      )}

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteTargetId)}
        title="Hapus Pesanan?"
        itemType="riwayat pesanan"
        itemName={deleteTargetId ? formatOrderId(deleteTargetId) : null}
        isDeleting={isDeleting}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
