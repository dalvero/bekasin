// app/mystore/orders/[orderId]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  FiArrowLeft,
  FiPackage,
  FiUser,
  FiSave,
  FiLoader,
  FiClipboard,
  FiAlertCircle,
} from "react-icons/fi";
import type { SellerOrderDetail } from "@/types"; // Impor SellerOrderDetail dari global types
import { OrderStatus } from "@prisma/client"; // Impor enum

// Opsi status yang bisa dipilih seller untuk diupdate
// Sesuaikan dengan alur bisnismu. Mungkin tidak semua transisi diizinkan dari setiap status.
const sellerAllowedStatusUpdateOptions: {
  value: OrderStatus;
  label: string;
}[] = [
  {
    value: "PROCESSING",
    label: "Proses Pesanan (Pembayaran Diterima)",
  },
  { value: "SHIPPED", label: "Kirim Pesanan" },
  { value: "COMPLETED", label: "Selesaikan Pesanan" },
  { value: "CANCELLED", label: "Batalkan Pesanan" }, // Gunakan dengan hati-hati
];

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.orderId as string;
  const { data: session } = useSession();
  const [order, setOrder] = useState<SellerOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatusForUpdate, setSelectedStatusForUpdate] =
    useState<string>("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) {
      router.push("/login");
      return;
    }

    // Ambil detail pesanan
    fetch(`/api/mystore/orders/${orderId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat data pesanan");
        return res.json();
      })
      .then((data: SellerOrderDetail) => {
        setOrder(data);
        setSelectedStatusForUpdate(data.status); // Set status awal untuk form edit
      })
      .catch((err: Error) =>
        setError(err.message || "Gagal memuat detail pesanan.")
      )
      .finally(() => setIsLoading(false));
  }, [orderId, router, session]);

  // Handler untuk update status pesanan
  const handleUpdateStatus = async () => {
    if (!selectedStatusForUpdate || !order) return;

    setIsUpdating(true);
    setUpdateError(null);

    try {
      const res = await fetch(`/api/mystore/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: selectedStatusForUpdate,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Gagal memperbarui status pesanan");
      }

      // Refresh data pesanan
      const updatedOrder = await res.json();
      setOrder((prev) => ({ ...prev!, status: updatedOrder.order.status }));
    } catch (err) {
      setUpdateError(
        err instanceof Error ? err.message : "Gagal memperbarui pesanan"
      );
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FiLoader className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <FiAlertCircle className="w-12 h-12 text-red-500" />
        <p className="text-lg font-medium text-gray-900">{error}</p>
        <button
          onClick={() => router.back()}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
        >
          <FiArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl px-4 py-8 mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <FiArrowLeft className="w-5 h-5 mr-2" />
          Kembali ke Daftar Pesanan
        </button>
        <div className="text-sm text-gray-500">
          Order ID: <span className="font-medium">{order.id}</span>
        </div>
      </div>

      {/* Status Pesanan */}
      <div className="p-6 mb-8 bg-white rounded-lg shadow-sm">
        <h2 className="flex items-center mb-4 text-lg font-medium">
          <FiClipboard className="w-5 h-5 mr-2" />
          Status Pesanan
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <div
            className={`px-3 py-1 text-sm font-medium rounded-full ${
              order.status === "PENDING"
                ? "bg-yellow-100 text-yellow-800"
                : order.status === "PROCESSING"
                  ? "bg-blue-100 text-blue-800"
                  : order.status === "SHIPPED"
                    ? "bg-purple-100 text-purple-800"
                    : order.status === "COMPLETED"
                      ? "bg-green-100 text-green-800"
                      : order.status === "CANCELLED"
                        ? "bg-red-100 text-red-800"
                        : "bg-gray-100 text-gray-800"
            }`}
          >
            {order.status}
          </div>

          {/* Form Update Status */}
          <div className="flex items-center gap-2 ml-auto">
            <select
              value={selectedStatusForUpdate}
              onChange={(e) => setSelectedStatusForUpdate(e.target.value)}
              className="px-3 py-1 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {sellerAllowedStatusUpdateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              onClick={handleUpdateStatus}
              disabled={isUpdating || selectedStatusForUpdate === order.status}
              className={`flex items-center px-3 py-1 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                isUpdating ? "cursor-wait" : ""
              }`}
            >
              {isUpdating ? (
                <FiLoader className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <FiSave className="w-4 h-4 mr-2" />
              )}
              Update Status
            </button>
          </div>
        </div>
        {updateError && (
          <p className="mt-2 text-sm text-red-600">{updateError}</p>
        )}
      </div>

      {/* Info Pembeli */}
      <div className="p-6 mb-8 bg-white rounded-lg shadow-sm">
        <h2 className="flex items-center mb-4 text-lg font-medium">
          <FiUser className="w-5 h-5 mr-2" />
          Informasi Pembeli
        </h2>
        <div className="space-y-2">
          <p>
            <span className="font-medium">Nama:</span> {order.customerName}
          </p>
          <p>
            <span className="font-medium">Email:</span> {order.customerEmail}
          </p>
        </div>
      </div>

      {/* Item Pesanan */}
      <div className="p-6 mb-8 bg-white rounded-lg shadow-sm">
        <h2 className="flex items-center mb-4 text-lg font-medium">
          <FiPackage className="w-5 h-5 mr-2" />
          Item Pesanan
        </h2>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center p-4 border rounded-lg"
            >
              {item.productImage && (
                <div className="relative w-16 h-16 mr-4">
                  <Image
                    src={item.productImage}
                    alt={item.productTitle}
                    fill
                    className="object-cover rounded-md"
                  />
                </div>
              )}
              <div className="flex-1">
                <h3 className="font-medium">{item.productTitle}</h3>
                <p className="text-sm text-gray-500">
                  {item.quantity} x Rp{" "}
                  {item.priceAtOrder.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium">
                  Rp{" "}
                  {(item.priceAtOrder * item.quantity).toLocaleString("id-ID")}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="flex justify-between pt-4 mt-4 text-lg font-medium border-t">
          <span>Total Pembayaran</span>
          <span>Rp {order.totalAmount.toLocaleString("id-ID")}</span>
        </div>
      </div>
    </div>
  );
}
