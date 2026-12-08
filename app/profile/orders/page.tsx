// app/profile/orders/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  FiLoader,
  FiSearch,
  FiCalendar,
  FiPackage,
  FiEye,
} from "react-icons/fi";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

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
  items: {
    id: string;
    name: string;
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
  const router = useRouter();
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
  const ordersPerPage = 10;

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
        <>
          {/* Tampilan Kartu Mobile */}
          <div className="block sm:hidden space-y-3">
            {currentOrders.map((order) => {
              const badge = getStatusBadge(order.status);
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-lg border border-gray-200 p-3 space-y-2.5"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-xs font-semibold text-teal-700">
                        #{order.id.substring(0, 8).toUpperCase()}
                      </p>
                      <div className="flex items-center text-[11px] text-gray-500 mt-0.5">
                        <FiCalendar className="mr-1 w-3 h-3" />
                        {formatOrderDate(order.createdAt)}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-xs text-gray-700 line-clamp-2">
                    {order.items
                      .map((item) => `${item.name} x${item.quantity}`)
                      .join(", ")}
                  </p>

                  <div className="flex justify-between items-center pt-1 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-900">
                      Rp {order.totalAmount.toLocaleString("id-ID")}
                    </p>
                    <button
                      type="button"
                      onClick={() => router.push(`/profile/orders/${order.id}`)}
                      className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 bg-teal-600 text-white text-xs rounded-md hover:bg-teal-700 transition-colors"
                    >
                      <FiEye className="w-3 h-3" />
                      <span>Detail</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tampilan Tabel Desktop */}
          <div className="hidden sm:block rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3.5 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      ID Pesanan
                    </th>
                    <th className="px-3.5 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-3.5 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      Produk
                    </th>
                    <th className="px-3.5 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-3.5 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-3.5 py-2.5 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {currentOrders.map((order) => {
                    const badge = getStatusBadge(order.status);
                    return (
                      <tr key={order.id} className="hover:bg-gray-50/70">
                        <td className="px-3.5 py-2.5 whitespace-nowrap text-xs font-medium text-teal-700">
                          #{order.id.substring(0, 8).toUpperCase()}
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap text-xs text-gray-500">
                          {formatOrderDate(order.createdAt)}
                        </td>
                        <td className="px-3.5 py-2.5 text-xs text-gray-700 max-w-xs">
                          <div className="truncate">
                            {order.items
                              .map((item) => `${item.name} x${item.quantity}`)
                              .join(", ")}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap text-xs font-medium text-gray-900">
                          Rp {order.totalAmount.toLocaleString("id-ID")}
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 inline-flex text-[11px] font-semibold rounded-full ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(`/profile/orders/${order.id}`)
                            }
                            className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 bg-teal-600 text-white text-xs rounded-md hover:bg-teal-700 transition-colors"
                          >
                            <FiEye className="w-3 h-3" />
                            <span>Detail</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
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
    </div>
  );
}
