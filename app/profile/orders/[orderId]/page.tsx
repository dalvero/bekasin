// app/profile/orders/[orderId]/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiPackage,
  FiArrowLeft,
  FiLoader,
  FiAlertCircle,
  FiMapPin,
  FiUser,
  FiCreditCard,
  FiClipboard,
  FiCheckCircle,
  FiTruck,
  FiXCircle,
} from "react-icons/fi";
import {
  DeliveryEstimate,
  PAYMENT_LABELS,
  SHIPPING_LABELS,
  formatOrderId,
} from "@/lib/orders";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    title: string;
    image: string | null;
  };
}

interface Order {
  id: string;
  status: string;
  createdAt: string;
  customerName: string;
  shippingAddress: string;
  phoneNumber: string;
  totalAmount: number;
  shippingCost: number;
  shippingMethod: string;
  paymentMethod: string;
  storeName?: string;
  deliveryEstimate?: DeliveryEstimate;
  items: OrderItem[];
}

const ORDER_STEPS = [
  { key: "PENDING", label: "Pesanan Dibuat", icon: FiClipboard },
  { key: "PROCESSING", label: "Diproses", icon: FiPackage },
  { key: "SHIPPED", label: "Dikirim", icon: FiTruck },
  { key: "DELIVERED", label: "Terkirim", icon: FiMapPin },
  { key: "COMPLETED", label: "Selesai", icon: FiCheckCircle },
] as const;

function getOrderProgressInfo(status: string, paymentMethod?: string) {
  const normalized = status.toUpperCase();
  const isCod = (paymentMethod || "").toLowerCase() === "cod";

  const descriptions: Record<string, string> = {
    PENDING: isCod
      ? "Pesanan Anda berhasil dibuat dan sedang menunggu konfirmasi dari penjual."
      : "Pesanan Anda berhasil dibuat. Silakan selesaikan pembayaran untuk melanjutkan.",
    PAID: "Pembayaran telah diterima. Penjual akan segera memproses pesanan Anda.",
    PROCESSING: "Pesanan telah disetujui penjual dan sedang dikemas.",
    SHIPPED: "Pesanan sedang dalam perjalanan menuju alamat pengiriman Anda.",
    DELIVERED: "Pesanan telah sampai di alamat tujuan.",
    COMPLETED: "Pesanan telah selesai. Terima kasih telah berbelanja di Bekasin!",
    CANCELLED: "Pesanan ini telah dibatalkan.",
    REFUNDED: "Dana untuk pesanan ini telah dikembalikan.",
  };

  const stepIndexMap: Record<string, number> = {
    PENDING: 0,
    PAID: 1,
    PROCESSING: 1,
    SHIPPED: 2,
    DELIVERED: 3,
    COMPLETED: 4,
  };

  return {
    normalized,
    isCancelledOrRefunded:
      normalized === "CANCELLED" || normalized === "REFUNDED",
    stepIndex: stepIndexMap[normalized] ?? 0,
    description:
      descriptions[normalized] ||
      "Status pesanan sedang diperbarui oleh penjual.",
  };
}

const StatusBadge = ({
  status,
  paymentMethod,
}: {
  status: string;
  paymentMethod?: string;
}) => {
  const isCod = (paymentMethod || "").toLowerCase() === "cod";
  const statusInfo: Record<
    string,
    { text: string; icon: React.ReactNode; color: string }
  > = {
    PENDING: {
      text: isCod ? "Menunggu Konfirmasi" : "Menunggu Pembayaran",
      icon: <FiClipboard className="mr-1 w-3.5 h-3.5" />,
      color: "bg-yellow-100 text-yellow-800",
    },
    PROCESSING: {
      text: "Diproses / Dikemas",
      icon: <FiPackage className="mr-1 w-3.5 h-3.5" />,
      color: "bg-blue-100 text-blue-800",
    },
    PAID: {
      text: "Dibayar",
      icon: <FiCheckCircle className="mr-1 w-3.5 h-3.5" />,
      color: "bg-blue-100 text-blue-800",
    },
    SHIPPED: {
      text: "Dikirim",
      icon: <FiTruck className="mr-1 w-3.5 h-3.5" />,
      color: "bg-teal-100 text-teal-800",
    },
    DELIVERED: {
      text: "Terkirim",
      icon: <FiPackage className="mr-1 w-3.5 h-3.5" />,
      color: "bg-emerald-100 text-emerald-800",
    },
    COMPLETED: {
      text: "Selesai",
      icon: <FiCheckCircle className="mr-1 w-3.5 h-3.5" />,
      color: "bg-green-100 text-green-800",
    },
    CANCELLED: {
      text: "Dibatalkan",
      icon: <FiXCircle className="mr-1 w-3.5 h-3.5" />,
      color: "bg-red-100 text-red-800",
    },
    REFUNDED: {
      text: "Dikembalikan",
      icon: <FiXCircle className="mr-1 w-3.5 h-3.5" />,
      color: "bg-gray-100 text-gray-700",
    },
  };

  const currentStatus =
    statusInfo[status.toUpperCase()] || statusInfo.PENDING;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${currentStatus.color}`}
    >
      {currentStatus.icon}
      {currentStatus.text}
    </span>
  );
};

export default function OrderDetailPage({
  params,
}: {
  params: { orderId: string };
}) {
  const { orderId } = params;
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;
    const fetchOrderDetails = async (silent = false) => {
      if (!silent) {
        setIsLoading(true);
        setError(null);
      }
      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(
            errorData.error || `Gagal memuat pesanan (HTTP ${res.status})`
          );
        }
        const data: Order = await res.json();
        if (!cancelled) setOrder(data);
      } catch (err: unknown) {
        if (!silent && !cancelled) {
          setError((err as Error).message);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchOrderDetails(false);

    // Sinkronisasi status real-time setiap 15 detik & saat tab kembali aktif
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") fetchOrderDetails(true);
    }, 15_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") fetchOrderDetails(true);
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[45vh]">
        <div className="flex items-center gap-2 text-teal-600 text-sm">
          <FiLoader className="animate-spin h-5 w-5" />
          <span>Memuat detail pesanan...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[45vh]">
        <div className="text-center p-6 max-w-sm rounded-lg border border-red-100 bg-red-50/40">
          <FiAlertCircle className="h-9 w-9 text-red-500 mx-auto" />
          <h2 className="mt-3 text-base font-bold text-gray-800">
            Terjadi Kesalahan
          </h2>
          <p className="mt-1 text-xs text-gray-600">{error}</p>
          <Link
            href="/profile/orders"
            className="mt-4 inline-block px-4 py-1.5 bg-teal-600 text-white text-xs font-medium rounded-md hover:bg-teal-700 transition-colors"
          >
            Kembali ke Daftar Pesanan
          </Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex justify-center items-center min-h-[45vh]">
        <div className="text-center p-6 max-w-sm">
          <FiPackage className="h-10 w-10 text-gray-300 mx-auto" />
          <h2 className="mt-3 text-base font-bold text-gray-800">
            Pesanan Tidak Ditemukan
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Pesanan yang Anda cari tidak ada atau telah dihapus.
          </p>
        </div>
      </div>
    );
  }

  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const progress = getOrderProgressInfo(order.status, order.paymentMethod);

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/profile/orders"
          className="text-xs font-medium text-teal-600 hover:text-teal-800 inline-flex items-center transition-colors"
        >
          <FiArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Kembali ke Daftar
          Pesanan
        </Link>
      </div>

      {/* Header & Progress Status */}
      <div className="rounded-lg border border-gray-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-gray-800">Detail Pesanan</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              ID Pesanan: {formatOrderId(order.id)} ·{" "}
              {new Date(order.createdAt).toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <StatusBadge
            status={order.status}
            paymentMethod={order.paymentMethod}
          />
        </div>

        {/* Keterangan & Stepper Status */}
        <div
          className={`rounded-lg p-3.5 border ${
            progress.isCancelledOrRefunded
              ? "bg-red-50/60 border-red-200"
              : "bg-teal-50/40 border-teal-100"
          }`}
        >
          <p
            className={`text-xs sm:text-sm font-medium ${
              progress.isCancelledOrRefunded
                ? "text-red-800"
                : "text-teal-900"
            }`}
          >
            {progress.description}
          </p>

          {!progress.isCancelledOrRefunded && (
            <div className="mt-4 grid grid-cols-5 gap-1">
              {ORDER_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isDone = idx <= progress.stepIndex;
                const isCurrent = idx === progress.stepIndex;
                return (
                  <div
                    key={step.key}
                    className="relative flex flex-col items-center text-center"
                  >
                    {idx > 0 && (
                      <div
                        className={`absolute top-3.5 right-1/2 w-full h-0.5 -z-0 ${
                          idx <= progress.stepIndex
                            ? "bg-teal-600"
                            : "bg-gray-200"
                        }`}
                      />
                    )}
                    <div
                      className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                        isDone
                          ? "bg-teal-600 border-teal-600 text-white"
                          : "bg-white border-gray-300 text-gray-400"
                      } ${isCurrent ? "ring-4 ring-teal-100" : ""}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span
                      className={`mt-1.5 text-[10px] sm:text-xs leading-tight ${
                        isDone
                          ? "font-semibold text-teal-800"
                          : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-12 lg:gap-4 space-y-4 lg:space-y-0">
        {/* Kolom Kiri */}
        <section className="lg:col-span-7 space-y-3">
          <div className="rounded-lg border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-2 flex items-center">
              <FiUser className="mr-2 text-teal-600 w-4 h-4" />
              Penerima
            </h2>
            <div className="space-y-0.5 text-xs sm:text-sm text-gray-700">
              <p className="font-medium">{order.customerName}</p>
              <p className="text-gray-500">{order.phoneNumber}</p>
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-2 flex items-center">
              <FiMapPin className="mr-2 text-teal-600 w-4 h-4" />
              Alamat Pengiriman
            </h2>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              {order.shippingAddress}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-2.5 flex items-center">
              <FiCreditCard className="mr-2 text-teal-600 w-4 h-4" />
              Info Pembayaran & Pengiriman
            </h2>
            <div className="space-y-2 text-xs sm:text-sm">
              {order.storeName && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Toko Penjual</span>
                  <span className="font-medium text-gray-800">
                    {order.storeName}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Metode Pengiriman</span>
                <span className="font-medium text-gray-800">
                  {SHIPPING_LABELS[order.shippingMethod] ||
                    order.shippingMethod?.replace("_", " ") ||
                    "-"}
                </span>
              </div>
              {order.deliveryEstimate && !progress.isCancelledOrRefunded && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Estimasi Pengiriman</span>
                  <span className="font-medium text-teal-700">
                    {order.deliveryEstimate.estimatedRange} (
                    {order.deliveryEstimate.label})
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Metode Pembayaran</span>
                <span className="font-medium text-gray-800">
                  {PAYMENT_LABELS[order.paymentMethod] ||
                    order.paymentMethod?.replace("_", " ") ||
                    "-"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Kolom Kanan */}
        <section className="lg:col-span-5">
          <div className="rounded-lg border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-900 border-b border-gray-100 pb-2.5 mb-3">
              Ringkasan Pesanan
            </h2>
            <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-start gap-3">
                  <div className="relative w-12 h-12 rounded-md border border-gray-200 overflow-hidden flex-shrink-0">
                    <Image
                      src={
                        item.product.image ||
                        "/images/placeholder-product.svg"
                      }
                      alt={item.product.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-xs line-clamp-2">
                      {item.product.title}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {item.quantity} x Rp {item.price.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <p className="font-medium text-gray-800 text-xs whitespace-nowrap">
                    Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                  </p>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-gray-100 pt-3 mt-3 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium text-gray-900">
                  Rp {subtotal.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Ongkos Kirim</span>
                <span className="font-medium text-gray-900">
                  Rp {order.shippingCost.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold pt-2 border-t border-gray-100">
                <span className="text-gray-900">Total</span>
                <span className="text-teal-600">
                  Rp {order.totalAmount.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
