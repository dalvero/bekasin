// app/mystore/orders/[orderId]/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  FiArrowLeft,
  FiPackage,
  FiUser,
  FiLoader,
  FiClipboard,
  FiAlertCircle,
  FiMapPin,
  FiCreditCard,
  FiTruck,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiPhone,
  FiMail,
  FiMessageSquare,
} from "react-icons/fi";
import type { SellerOrderDetail } from "@/types";
import type { OrderStatus } from "@prisma/client";
import { PAYMENT_LABELS, SHIPPING_LABELS, formatOrderId } from "@/lib/orders";
import { showToast } from "@/app/components/CustomToast";
import ConfirmDeleteDialog from "@/app/admin/components/ConfirmDeleteDialog";

const ORDER_STEPS = [
  { key: "PENDING", label: "Pesanan Masuk", icon: FiClipboard },
  { key: "PROCESSING", label: "Diproses", icon: FiPackage },
  { key: "SHIPPED", label: "Dikirim", icon: FiTruck },
  { key: "DELIVERED", label: "Terkirim", icon: FiMapPin },
  { key: "COMPLETED", label: "Selesai", icon: FiCheckCircle },
] as const;

const STEP_INDEX: Record<string, number> = {
  PENDING: 0,
  PROCESSING: 1,
  SHIPPED: 2,
  DELIVERED: 3,
  COMPLETED: 4,
};

const ORDER_STATUS_META: Record<
  string,
  { label: string; badgeClass: string; sellerHint: string }
> = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    badgeClass: "bg-amber-100 text-amber-800",
    sellerHint:
      "Periksa stok dan alamat pengiriman, lalu klik Terima & Proses untuk mulai menyiapkan pesanan.",
  },
  PROCESSING: {
    label: "Diproses / Dikemas",
    badgeClass: "bg-blue-100 text-blue-800",
    sellerHint:
      "Pesanan sedang disiapkan. Klik Tandai Dikirim saat paket sudah diserahkan ke kurir / mulai diantar.",
  },
  SHIPPED: {
    label: "Sedang Dikirim",
    badgeClass: "bg-teal-100 text-teal-800",
    sellerHint:
      "Pesanan dalam perjalanan ke pembeli. Klik Tandai Terkirim setelah barang diterima pembeli.",
  },
  DELIVERED: {
    label: "Terkirim",
    badgeClass: "bg-emerald-100 text-emerald-800",
    sellerHint:
      "Barang telah sampai di alamat tujuan. Klik Selesaikan Pesanan untuk menutup transaksi.",
  },
  COMPLETED: {
    label: "Selesai",
    badgeClass: "bg-green-100 text-green-800",
    sellerHint: "Transaksi telah selesai sepenuhnya.",
  },
  CANCELLED: {
    label: "Dibatalkan",
    badgeClass: "bg-red-100 text-red-800",
    sellerHint: "Pesanan dibatalkan dan stok produk telah dikembalikan.",
  },
  REFUNDED: {
    label: "Dikembalikan",
    badgeClass: "bg-gray-100 text-gray-700",
    sellerHint: "Dana pesanan telah dikembalikan.",
  },
};

const PAYMENT_STATUS_STYLE: Record<string, string> = {
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  UNPAID: "bg-amber-50 text-amber-700 border-amber-200",
  PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
  REFUNDED: "bg-gray-50 text-gray-600 border-gray-200",
};

const NEXT_STEP_ACTION: Record<
  string,
  { status: OrderStatus; label: string }
> = {
  PENDING: { status: "PROCESSING", label: "Terima & Proses Pesanan" },
  PROCESSING: { status: "SHIPPED", label: "Tandai Dikirim" },
  SHIPPED: { status: "DELIVERED", label: "Tandai Terkirim" },
  DELIVERED: { status: "COMPLETED", label: "Selesaikan Pesanan" },
};

const POLL_INTERVAL_MS = 15_000;

export default function SellerOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.orderId as string;
  const { data: session, status: sessionStatus } = useSession();

  const [order, setOrder] = useState<SellerOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const fetchOrder = useCallback(
    async (silent = false) => {
      if (!orderId || sessionStatus !== "authenticated") return;
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
        setError(null);
      }

      try {
        const res = await fetch(`/api/mystore/orders/${orderId}`, {
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Gagal memuat detail pesanan.");
        }
        setOrder(data as SellerOrderDetail);
        setError(null);
      } catch (err) {
        if (!silent) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat detail pesanan."
          );
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [orderId, sessionStatus]
  );

  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (sessionStatus === "authenticated") {
      fetchOrder(false);
    }
  }, [sessionStatus, router, fetchOrder]);

  // Silent real-time polling setiap 15 detik & saat tab kembali aktif
  useEffect(() => {
    if (sessionStatus !== "authenticated" || !session?.user?.id) return;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") fetchOrder(true);
    }, POLL_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") fetchOrder(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [sessionStatus, session?.user?.id, fetchOrder]);

  const handleTransitionStatus = async (nextStatus: OrderStatus) => {
    if (!order) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/mystore/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal memperbarui status pesanan.");
      }

      setOrder((prev) =>
        prev
          ? {
              ...prev,
              status: data.order.status,
              paymentStatus: data.order.paymentStatus,
              paymentStatusLabel: data.order.paymentStatusLabel,
            }
          : prev
      );
      showToast(
        nextStatus === "CANCELLED"
          ? "Pesanan dibatalkan dan stok produk telah dikembalikan."
          : "Status pesanan berhasil diperbarui.",
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memperbarui pesanan.",
        "error"
      );
    } finally {
      setIsUpdating(false);
      setShowCancelDialog(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex items-center gap-2 text-teal-600 text-sm">
          <FiLoader className="w-5 h-5 animate-spin" />
          <span>Memuat detail pesanan...</span>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-8 text-center space-y-3">
        <FiAlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <p className="text-sm font-medium text-gray-900">
          {error || "Pesanan tidak ditemukan."}
        </p>
        <Link
          href="/mystore/orders"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Pesanan Masuk</span>
        </Link>
      </div>
    );
  }

  const normalizedStatus = order.status.toUpperCase();
  const statusMeta =
    ORDER_STATUS_META[normalizedStatus] || ORDER_STATUS_META.PENDING;
  const isCancelledOrRefunded =
    normalizedStatus === "CANCELLED" || normalizedStatus === "REFUNDED";
  const currentStepIdx = STEP_INDEX[normalizedStatus] ?? 0;
  const nextAction = NEXT_STEP_ACTION[normalizedStatus];
  const canCancel =
    normalizedStatus === "PENDING" || normalizedStatus === "PROCESSING";
  const paymentStyle =
    PAYMENT_STATUS_STYLE[order.paymentStatus] || PAYMENT_STATUS_STYLE.PENDING;
  const isCod = (order.paymentMethod || "cod").toLowerCase() === "cod";
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.priceAtOrder * item.quantity,
    0
  );

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/mystore/orders"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-teal-700 hover:text-teal-800 transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          <span>Kembali ke Pesanan Masuk</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchOrder(true)}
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

      {/* Header + Stepper + Aksi Cepat */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">
              Detail Pesanan {formatOrderId(order.id)}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Dibuat pada{" "}
              {new Date(order.createdAt).toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 text-xs font-semibold rounded-full ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full border ${paymentStyle}`}
            >
              <FiCreditCard className="w-3.5 h-3.5" />
              {order.paymentStatusLabel || order.paymentStatus}
            </span>
          </div>
        </div>

        {/* Progress Tracker 5 Tahap */}
        <div
          className={`rounded-xl p-4 border ${
            isCancelledOrRefunded
              ? "bg-red-50/60 border-red-200"
              : "bg-teal-50/40 border-teal-100"
          }`}
        >
          <p
            className={`text-xs sm:text-sm font-medium ${
              isCancelledOrRefunded ? "text-red-800" : "text-teal-900"
            }`}
          >
            {statusMeta.sellerHint}
          </p>

          {!isCancelledOrRefunded && (
            <div className="mt-4 grid grid-cols-5 gap-1">
              {ORDER_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isDone = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                return (
                  <div
                    key={step.key}
                    className="relative flex flex-col items-center text-center"
                  >
                    {idx > 0 && (
                      <div
                        className={`absolute top-3.5 right-1/2 w-full h-0.5 -z-0 ${
                          idx <= currentStepIdx ? "bg-teal-600" : "bg-gray-200"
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

        {/* Tombol Aksi Seller Kontekstual */}
        {(nextAction || canCancel) && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
            {canCancel && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => setShowCancelDialog(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg disabled:opacity-50 transition-colors"
              >
                <FiXCircle className="w-4 h-4" />
                <span>Batalkan Pesanan</span>
              </button>
            )}
            {nextAction && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => handleTransitionStatus(nextAction.status)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg disabled:opacity-60 transition-colors"
              >
                {isUpdating ? (
                  <FiLoader className="w-4 h-4 animate-spin" />
                ) : (
                  <FiCheckCircle className="w-4 h-4" />
                )}
                <span>{isUpdating ? "Memperbarui..." : nextAction.label}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Konten 2 Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Kiri: Info Pembeli, Alamat, Status Bayar & Pengiriman */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <FiUser className="text-teal-600 w-4 h-4" />
              <span>Informasi Pembeli & Pengiriman</span>
            </h2>
            <div className="space-y-2 text-xs sm:text-sm text-gray-700">
              <p className="font-semibold text-gray-900">
                {order.customerName}
              </p>
              {order.phoneNumber && (
                <p className="flex items-center gap-2 text-gray-600">
                  <FiPhone className="w-3.5 h-3.5 text-gray-400" />
                  <span>{order.phoneNumber}</span>
                </p>
              )}
              <p className="flex items-center gap-2 text-gray-600">
                <FiMail className="w-3.5 h-3.5 text-gray-400" />
                <span>{order.customerEmail}</span>
              </p>
              <div className="pt-2 border-t border-gray-100 flex items-start gap-2">
                <FiMapPin className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                <p className="text-gray-700 leading-relaxed">
                  {order.shippingAddress}
                </p>
              </div>
              {order.orderNotes && (
                <div className="p-2.5 bg-amber-50/70 border border-amber-100 rounded-lg flex items-start gap-2 text-xs text-amber-900">
                  <FiMessageSquare className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-amber-600" />
                  <span>Catatan pembeli: {order.orderNotes}</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <FiCreditCard className="text-teal-600 w-4 h-4" />
              <span>Pembayaran & Pengiriman</span>
            </h2>
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Metode Pembayaran</span>
                <span className="font-medium text-gray-900">
                  {PAYMENT_LABELS[order.paymentMethod || "cod"] ||
                    order.paymentMethod ||
                    "Bayar di Tempat (COD)"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Status Pembayaran</span>
                <span className="font-semibold text-gray-900">
                  {order.paymentStatusLabel || order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Metode Pengiriman</span>
                <span className="font-medium text-gray-900">
                  {SHIPPING_LABELS[order.shippingMethod || "direct_delivery"] ||
                    order.shippingMethod ||
                    "Antar Langsung"}
                </span>
              </div>
              {order.deliveryEstimate && !isCancelledOrRefunded && (
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Estimasi Tiba</span>
                  <span className="font-medium text-teal-700">
                    {order.deliveryEstimate.estimatedRange} (
                    {order.deliveryEstimate.label})
                  </span>
                </div>
              )}
            </div>
            {isCod && !isCancelledOrRefunded && order.paymentStatus !== "PAID" && (
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-100 rounded-lg p-2.5">
                Pesanan COD: pembayaran tunai diterima saat barang sampai. Status
                bayar otomatis berubah menjadi <strong>Lunas (COD)</strong> saat
                pesanan ditandai <strong>Terkirim</strong>.
              </p>
            )}
          </div>
        </div>

        {/* Kanan: Daftar Produk & Rincian Total */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] p-5">
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100 mb-3">
              <FiPackage className="text-teal-600 w-4 h-4" />
              <span>Item Pesanan ({order.items.length} produk)</span>
            </h2>

            <div className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="py-3 first:pt-0 flex items-center gap-3.5"
                >
                  <div className="relative w-16 h-16 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 flex-shrink-0">
                    <Image
                      src={
                        item.productImage || "/images/placeholder-product.svg"
                      }
                      alt={item.productTitle}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 line-clamp-2">
                      {item.productTitle}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {item.quantity} × Rp{" "}
                      {item.priceAtOrder.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                    Rp{" "}
                    {(item.priceAtOrder * item.quantity).toLocaleString("id-ID")}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal Produk</span>
                <span className="font-medium text-gray-900">
                  Rp {subtotal.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Ongkos Kirim</span>
                <span className="font-medium text-gray-900">
                  Rp {(order.shippingCost ?? 0).toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2.5 border-t border-gray-100">
                <span className="text-gray-900">Total Pembayaran</span>
                <span className="text-teal-700">
                  Rp {order.totalAmount.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDeleteDialog
        isOpen={showCancelDialog}
        title="Batalkan Pesanan?"
        itemType="pesanan"
        itemName={`${formatOrderId(order.id)} (stok produk akan dikembalikan otomatis)`}
        isDeleting={isUpdating}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={() => handleTransitionStatus("CANCELLED")}
      />
    </div>
  );
}
