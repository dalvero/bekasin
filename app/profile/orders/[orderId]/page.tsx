// app/profile/orders/[orderId]/page.tsx
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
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
  FiClock,
  FiStar,
} from "react-icons/fi";
import {
  DeliveryEstimate,
  PAYMENT_LABELS,
  SHIPPING_LABELS,
  formatOrderId,
  getPaymentDeadline,
} from "@/lib/orders";
import { openMidtransSnap } from "@/lib/midtransClient";
import { toast } from "react-hot-toast";
import ConfirmDeleteDialog from "@/app/admin/components/ConfirmDeleteDialog";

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
  const [isPaying, setIsPaying] = useState(false);
  const [isSyncingPayment, setIsSyncingPayment] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [reviewedProductIds, setReviewedProductIds] = useState<Set<string>>(
    new Set()
  );
  const [reviewingProductId, setReviewingProductId] = useState<string | null>(
    null
  );
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const autoExpireSyncedRef = useRef(false);

  const getStoredMidtransOrderId = useCallback((): string | undefined => {
    if (typeof window === "undefined") return undefined;
    try {
      return window.sessionStorage.getItem(`midtrans:${orderId}`) || undefined;
    } catch {
      return undefined;
    }
  }, [orderId]);

  const setStoredMidtransOrderId = (midtransOrderId?: string) => {
    if (typeof window === "undefined" || !midtransOrderId) return;
    try {
      window.sessionStorage.setItem(`midtrans:${orderId}`, midtransOrderId);
    } catch {
      // Abaikan error storage
    }
  };

  const formatCountdown = (totalSec: number): string => {
    const safe = Math.max(0, totalSec);
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return h > 0 ? `${String(h).padStart(2, "0")}:${mm}:${ss}` : `${mm}:${ss}`;
  };

  const handleSyncPayment = useCallback(
    async (midtransOrderId?: string, silent = false) => {
      if (!orderId) return;
      if (!silent) setIsSyncingPayment(true);
      try {
        const res = await fetch("/api/payments/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            midtransOrderId: midtransOrderId || getStoredMidtransOrderId(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal mengecek status pembayaran.");
        }
        if (data.status) {
          if (data.status === "PROCESSING") {
          try {
            window.sessionStorage.removeItem(`midtrans:${orderId}`);
          } catch {}
          setOrder((prev) => (prev ? { ...prev, status: data.status } : prev));
        } else {
          setOrder((prev) => (prev ? { ...prev, status: data.status } : prev));
        }
          if (!silent) {
            if (data.status === "PROCESSING") {
              toast.success("Pembayaran berhasil dikonfirmasi!");
            } else if (data.expired) {
              toast.error(
                "Batas waktu pembayaran habis. Pesanan otomatis dibatalkan."
              );
            } else if (data.synced) {
              toast(
                `Status pembayaran saat ini: ${data.midtransStatus || data.status}`
              );
            } else {
              toast(
                "Menunggu pembayaran. Selesaikan melalui tombol Bayar Sekarang."
              );
            }
          }
        }
      } catch (err) {
        if (!silent) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Gagal mengecek status pembayaran."
          );
        }
      } finally {
        if (!silent) setIsSyncingPayment(false);
      }
    },
    [orderId, getStoredMidtransOrderId]
  );

  // Hitung mundur batas waktu pembayaran & batalkan otomatis saat timer habis
  useEffect(() => {
    if (
      !order ||
      order.status.toUpperCase() !== "PENDING" ||
      (order.paymentMethod || "cod").toLowerCase() === "cod"
    ) {
      setRemainingSeconds(null);
      return;
    }

    const deadline = getPaymentDeadline(order.createdAt, order.paymentMethod);
    if (!deadline) {
      setRemainingSeconds(null);
      return;
    }

    const tick = () => {
      const diff = Math.floor((deadline.getTime() - Date.now()) / 1000);
      setRemainingSeconds(Math.max(0, diff));
      if (diff <= 0 && !autoExpireSyncedRef.current) {
        autoExpireSyncedRef.current = true;
        handleSyncPayment(undefined, true);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [order, handleSyncPayment]);

  const handlePayNow = async () => {
    if (!order) return;
    setIsPaying(true);
    try {
      const res = await fetch("/api/payments/snap-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          midtransOrderId: getStoredMidtransOrderId(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.expired) {
          setOrder((prev) => (prev ? { ...prev, status: "CANCELLED" } : prev));
        }
        throw new Error(data.error || "Gagal membuka popup pembayaran.");
      }
      if (data.alreadyPaid) {
        setOrder((prev) => (prev ? { ...prev, status: "PROCESSING" } : prev));
        toast.success("Pembayaran sudah diterima!");
        return;
      }

      setStoredMidtransOrderId(data.midtransOrderId);

      await openMidtransSnap(data.token, {
        onSuccess: async () => {
          await handleSyncPayment(data.midtransOrderId);
        },
        onPending: () => {
          toast.success("Silakan selesaikan pembayaran sesuai instruksi.");
        },
        onError: () => {
          toast.error("Pembayaran gagal. Silakan coba lagi.");
        },
        onClose: () => {
          toast("Popup pembayaran ditutup.");
        },
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memulai pembayaran."
      );
    } finally {
      setIsPaying(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    setIsCancelling(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          midtransOrderId: getStoredMidtransOrderId(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal membatalkan pesanan.");
      }
      setOrder((prev) => (prev ? { ...prev, status: "CANCELLED" } : prev));
      toast.success("Pesanan dibatalkan dan stok produk telah dikembalikan.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal membatalkan pesanan."
      );
    } finally {
      setIsCancelling(false);
      setShowCancelDialog(false);
    }
  };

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

  useEffect(() => {
    if (order?.status?.toUpperCase() !== "COMPLETED") return;
    fetch("/api/profile/reviews")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!Array.isArray(data?.reviews)) return;
        setReviewedProductIds(
          new Set(data.reviews.map((r: { productId: string }) => r.productId))
        );
      })
      .catch(() => {});
  }, [order?.status]);

  const handleSubmitReview = async (productId: string) => {
    const comment = reviewComment.trim();
    if (comment.length < 3) {
      toast.error("Ulasan minimal 3 karakter.");
      return;
    }
    setIsSubmittingReview(true);
    try {
      const res = await fetch("/api/profile/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating: reviewRating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengirim ulasan.");
      }
      setReviewedProductIds((prev) => new Set(prev).add(productId));
      setReviewingProductId(null);
      setReviewRating(5);
      setReviewComment("");
      toast.success("Ulasan berhasil dikirim!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengirim ulasan."
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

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

          {order.status.toUpperCase() === "PENDING" && (
            <div className="mt-3 space-y-2.5">
              {(order.paymentMethod || "cod").toLowerCase() !== "cod" &&
                remainingSeconds !== null && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
                    <FiClock className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      {remainingSeconds > 0
                        ? `Batas waktu pembayaran: ${formatCountdown(remainingSeconds)}`
                        : "Waktu pembayaran habis, membatalkan pesanan..."}
                    </span>
                  </div>
                )}

              <div className="flex flex-wrap items-center gap-2">
                {(order.paymentMethod || "cod").toLowerCase() !== "cod" && (
                  <>
                    <button
                      type="button"
                      onClick={handlePayNow}
                      disabled={
                        isPaying ||
                        (remainingSeconds !== null && remainingSeconds <= 0)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-medium rounded-lg disabled:opacity-60 transition-colors"
                    >
                      {isPaying ? (
                        <FiLoader className="w-4 h-4 animate-spin" />
                      ) : (
                        <FiCreditCard className="w-4 h-4" />
                      )}
                      <span>
                        {isPaying ? "Membuka Pembayaran..." : "Bayar Sekarang"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSyncPayment()}
                      disabled={isSyncingPayment}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-gray-50 text-teal-700 border border-teal-200 text-xs sm:text-sm font-medium rounded-lg disabled:opacity-60 transition-colors"
                    >
                      <FiCheckCircle className="w-4 h-4" />
                      <span>
                        {isSyncingPayment
                          ? "Mengecek..."
                          : "Cek Status Pembayaran"}
                      </span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShowCancelDialog(true)}
                  disabled={isCancelling}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs sm:text-sm font-medium rounded-lg disabled:opacity-60 transition-colors"
                >
                  <FiXCircle className="w-4 h-4" />
                  <span>Batalkan Pesanan</span>
                </button>
              </div>
            </div>
          )}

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
            <div className="space-y-3">
              {order.items.map((item) => {
                const isCompleted = order.status.toUpperCase() === "COMPLETED";
                const alreadyReviewed = reviewedProductIds.has(item.product.id);
                const isEditingThis = reviewingProductId === item.product.id;

                return (
                  <div key={item.id} className="space-y-2">
                    <div className="flex items-start gap-3">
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
                        {isCompleted && (
                          <div className="mt-1.5">
                            {alreadyReviewed ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700">
                                <FiCheckCircle className="w-3 h-3" />
                                Sudah Diulas
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewingProductId(
                                    isEditingThis ? null : item.product.id
                                  );
                                  setReviewRating(5);
                                  setReviewComment("");
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline"
                              >
                                <FiStar className="w-3 h-3" />
                                {isEditingThis ? "Batal" : "Beri Ulasan"}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                      <p className="font-medium text-gray-800 text-xs whitespace-nowrap">
                        Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                      </p>
                    </div>

                    {isCompleted && !alreadyReviewed && isEditingThis && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2.5">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              aria-label={`${star} bintang`}
                              onClick={() => setReviewRating(star)}
                              className="p-0.5"
                            >
                              <FiStar
                                className={`w-4 h-4 ${
                                  star <= reviewRating
                                    ? "text-amber-400 fill-current"
                                    : "text-gray-300"
                                }`}
                              />
                            </button>
                          ))}
                          <span className="text-[11px] text-gray-500 ml-1">
                            {reviewRating}/5
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          maxLength={1000}
                          value={reviewComment}
                          onChange={(e) => {
                            setReviewComment(e.target.value);
                            e.target.style.height = "auto";
                            e.target.style.height = `${e.target.scrollHeight}px`;
                          }}
                          placeholder="Bagikan pengalamanmu tentang produk ini..."
                          className="w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-teal-600 resize-none overflow-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={isSubmittingReview}
                            onClick={() => handleSubmitReview(item.product.id)}
                            className="px-3 py-1.5 text-xs font-medium bg-teal-600 hover:bg-teal-700 text-white rounded-md disabled:opacity-60"
                          >
                            {isSubmittingReview ? "Mengirim..." : "Kirim Ulasan"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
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

      <ConfirmDeleteDialog
        isOpen={showCancelDialog}
        title="Batalkan Pesanan?"
        itemType="pesanan"
        itemName={`${formatOrderId(order.id)} (stok produk akan dikembalikan otomatis)`}
        isDeleting={isCancelling}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={handleCancelOrder}
      />
    </div>
  );
}
