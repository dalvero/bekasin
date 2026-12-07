// app/mystore/orders/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FiSearch,
  FiFilter,
  FiEye,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  FiPackage,
  FiAlertTriangle,
  FiInbox,
} from "react-icons/fi";
import type { SellerOrderListItem } from "@/types"; // Impor tipe ini dari global types

// Define order status constants
const ORDER_STATUS = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

type OrderStatusType = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

// Komponen Skeleton untuk Baris Tabel Pesanan
const OrderSkeletonRow = () => (
  <tr className="animate-pulse">
    <td className="px-5 py-4">
      <div className="h-4 bg-gray-200 rounded w-24"></div>
    </td>
    <td className="px-5 py-4">
      <div className="h-4 bg-gray-200 rounded w-32"></div>
    </td>
    <td className="px-5 py-4">
      <div className="h-4 bg-gray-200 rounded w-20"></div>
    </td>
    <td className="px-5 py-4">
      <div className="h-4 bg-gray-200 rounded w-16"></div>
    </td>
    <td className="px-5 py-4">
      <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
    </td>
    <td className="px-5 py-4">
      <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
    </td>
    <td className="px-5 py-4">
      <div className="h-8 w-8 bg-gray-200 rounded"></div>
    </td>
  </tr>
);

// Opsi untuk filter status
const statusOptions: { value: OrderStatusType | "all"; label: string }[] = [
  { value: "all", label: "Semua Status" },
  { value: ORDER_STATUS.PENDING, label: "Pending" },
  { value: ORDER_STATUS.PROCESSING, label: "Diproses" },
  { value: ORDER_STATUS.SHIPPED, label: "Dikirim" },
  { value: ORDER_STATUS.DELIVERED, label: "Diterima Pembeli" },
  { value: ORDER_STATUS.COMPLETED, label: "Selesai" },
  { value: ORDER_STATUS.CANCELLED, label: "Dibatalkan" },
];

export default function MyOrdersPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [orders, setOrders] = useState<SellerOrderListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<OrderStatusType | "all">(
    "all"
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage] = useState(10); // Sesuaikan

  const fetchData = useCallback(
    async (pageToFetch: number = 1) => {
      setIsLoading(true);
      setError(null);

      if (sessionStatus !== "authenticated" || !session?.user?.id) {
        if (sessionStatus === "unauthenticated") {
          setError("Anda harus login sebagai penjual.");
          setIsLoading(false);
        }
        return;
      }

      const queryParams = new URLSearchParams({
        status: filterStatus,
        search: searchTerm,
        page: pageToFetch.toString(),
        limit: itemsPerPage.toString(),
      });

      try {
        const res = await fetch(
          `/api/mystore/orders?${queryParams.toString()}`
        );
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Gagal memuat daftar pesanan.");
        }
        const result = await res.json();
        if (!result || !Array.isArray(result.data) || !result.pagination) {
          throw new Error("Format data pesanan tidak sesuai dari API.");
        }
        setOrders(result.data);
        setCurrentPage(result.pagination.page);
        setTotalPages(result.pagination.totalPages);
      } catch (err: unknown) {
        const anError = err as Error;
        setError(anError.message || "Terjadi kesalahan.");
        console.error("Fetch orders error:", anError);
        setOrders([]);
        setTotalPages(1);
        setCurrentPage(1);
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user?.id, sessionStatus, filterStatus, searchTerm, itemsPerPage]
  );

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchData(currentPage);
    } else if (sessionStatus === "loading") {
      setIsLoading(true);
    }
  }, [sessionStatus, currentPage, fetchData]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (sessionStatus === "authenticated") {
        setCurrentPage(1);
        fetchData(1);
      }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, sessionStatus]); // fetchData tidak perlu di sini karena sudah di-handle oleh page change

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      setCurrentPage(1);
      fetchData(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus, sessionStatus]); // fetchData tidak perlu di sini

  const getStatusBadgeColor = (status: OrderStatusType | string) => {
    switch (status) {
      case ORDER_STATUS.PENDING:
        return "bg-yellow-100 text-yellow-800";
      case ORDER_STATUS.PROCESSING:
        return "bg-blue-100 text-blue-800";
      case ORDER_STATUS.SHIPPED:
        return "bg-indigo-100 text-indigo-800";
      case ORDER_STATUS.DELIVERED:
        return "bg-purple-100 text-purple-800";
      case ORDER_STATUS.COMPLETED:
        return "bg-green-100 text-green-800";
      case ORDER_STATUS.CANCELLED:
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  const getPaymentStatusBadgeColor = (status: string) => {
    // Asumsi status pembayaran string 'PAID', 'UNPAID', 'PENDING', 'FAILED'
    switch (status.toUpperCase()) {
      case "PAID":
        return "bg-green-100 text-green-800";
      case "UNPAID":
        return "bg-red-100 text-red-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "FAILED":
        return "bg-orange-100 text-orange-800"; // Contoh warna
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Pesanan Masuk</h1>

      <div className="flex flex-col md:flex-row gap-4 p-4 bg-white rounded-lg shadow">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Cari ID Pesanan, Nama/Email Pembeli..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          />
        </div>
        <div className="relative flex-shrink-0 w-full md:w-56">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiFilter className="h-5 w-5 text-gray-400" />
          </div>
          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as OrderStatusType | "all")
            }
            className="block w-full pl-10 pr-8 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm appearance-none"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="capitalize">
                {opt.label}
              </option>
            ))}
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
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  ID Pesanan
                </th>
                <th
                  scope="col"
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Tanggal
                </th>
                <th
                  scope="col"
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Pembeli
                </th>
                <th
                  scope="col"
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Total
                </th>
                <th
                  scope="col"
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Status Pesanan
                </th>
                <th
                  scope="col"
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Status Bayar
                </th>
                <th
                  scope="col"
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && orders.length === 0 ? (
                Array(itemsPerPage)
                  .fill(0)
                  .map((_, i) => (
                    <OrderSkeletonRow key={`skeleton-order-${i}`} />
                  ))
              ) : error ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 px-6 text-red-600 bg-red-50"
                  >
                    <FiAlertTriangle className="inline mr-2" /> {error}
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-16 px-6 text-gray-500"
                  >
                    <FiInbox className="mx-auto text-4xl text-gray-300 mb-2" />{" "}
                    Tidak ada pesanan ditemukan.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      isLoading ? "opacity-50" : ""
                    }`}
                  >
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-blue-600 hover:underline">
                      <Link href={`/mystore/orders/${order.id}`}>
                        {order.id.substring(0, 8)}...
                      </Link>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-700">
                      {order.customerName}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-semibold text-gray-800">
                      Rp {order.totalAmount.toLocaleString("id-ID")}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(
                          order.status
                        )} capitalize`}
                      >
                        {order.status.replace(/_/g, " ").toLowerCase()}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${getPaymentStatusBadgeColor(
                          order.paymentStatus
                        )} capitalize`}
                      >
                        {order.paymentStatus.replace(/_/g, " ").toLowerCase()}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-medium">
                      <Link
                        href={`/mystore/orders/${order.id}`}
                        className="text-blue-600 hover:text-blue-800 inline-flex items-center"
                        title="Lihat Detail Pesanan"
                      >
                        <FiEye size={16} />{" "}
                        <span className="ml-1 hidden sm:inline">Detail</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Kontrol Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage <= 1 || isLoading}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                {" "}
                Previous{" "}
              </button>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage >= totalPages || isLoading}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                {" "}
                Next{" "}
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  {" "}
                  Halaman <span className="font-medium">
                    {currentPage}
                  </span>{" "}
                  dari <span className="font-medium">{totalPages}</span> (
                  {isLoading ? "..." : orders.length} dari{" "}
                  {isLoading
                    ? "..."
                    : itemsPerPage * (currentPage - 1) + orders.length}{" "}
                  item){" "}
                </p>
              </div>
              <div>
                <nav
                  className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                  aria-label="Pagination"
                >
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={currentPage <= 1 || isLoading}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {" "}
                    <span className="sr-only">Previous</span>{" "}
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
                    </svg>{" "}
                  </button>
                  {/* TODO: Logic untuk render nomor halaman */}
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={currentPage >= totalPages || isLoading}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {" "}
                    <span className="sr-only">Next</span>{" "}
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
                    </svg>{" "}
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
