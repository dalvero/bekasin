"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FiDollarSign,
  FiShoppingCart,
  FiBox,
  FiUsers,
  FiAlertCircle,
  FiPackage,
  FiPlusCircle,
  FiArrowRight,
  FiSettings,
  FiStar,
  FiClock,
} from "react-icons/fi";

interface DashboardSummary {
  todaySales: number;
  pendingOrders: number;
  lowStockProducts: number;
  totalCustomers?: number;
  recentActivities?: { id: string; description: string; time: string }[];
  importantAlerts?: {
    id: string;
    message: string;
    severity: "info" | "warning" | "danger";
  }[];
}

export default function MyStoreDashboardPage() {
  const { data: session, status } = useSession();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id) return;

    let cancelled = false;
    const loadSummary = async (silent = false) => {
      if (!silent) {
        setIsLoading(true);
        setError(null);
      }
      try {
        const res = await fetch("/api/mystore/summary", { cache: "no-store" });
        if (cancelled) return;
        if (!res.ok) {
          if (res.status === 404) {
            setSummary(null);
            return;
          }
          throw new Error("Gagal memuat ringkasan dasbor");
        }
        const data: DashboardSummary = await res.json();
        if (!cancelled) setSummary(data);
      } catch (err: unknown) {
        if (!silent && !cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat memuat data."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadSummary(false);

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") loadSummary(true);
    }, 20_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") loadSummary(true);
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [status, session?.user?.id]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-7 bg-gray-200 rounded-lg w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white p-4 rounded-2xl border border-gray-100 h-28"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 h-60" />
          <div className="bg-white rounded-2xl border border-gray-100 h-60" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-6 text-center shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <div className="inline-flex items-center gap-2 text-sm text-red-600 bg-red-50 px-4 py-2.5 rounded-xl">
          <FiAlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <FiPackage className="mx-auto h-10 w-10 text-teal-600 mb-3" />
        <h3 className="text-base font-semibold text-gray-900">
          Belum Ada Data Toko
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          Mulai dengan menambahkan produk pertama Anda ke toko.
        </p>
        <Link
          href="/mystore/listings/new"
          className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl text-white bg-teal-600 hover:bg-teal-700 transition-colors"
        >
          <FiPlusCircle className="w-4 h-4" />
          Tambah Produk Pertama
        </Link>
      </div>
    );
  }

  const statCards = [
    {
      label: "Penjualan Hari Ini",
      value: formatCurrency(summary.todaySales ?? 0),
      note: "Pendapatan hari ini",
      noteClass: "text-emerald-600",
      icon: FiDollarSign,
      iconBg: "bg-emerald-50 text-emerald-600",
      href: "/mystore/payouts",
    },
    {
      label: "Pesanan Pending",
      value: (summary.pendingOrders ?? 0).toLocaleString("id-ID"),
      note:
        (summary.pendingOrders ?? 0) > 0
          ? "Menunggu diproses"
          : "Tidak ada antrean",
      noteClass:
        (summary.pendingOrders ?? 0) > 0 ? "text-amber-600" : "text-gray-500",
      icon: FiShoppingCart,
      iconBg: "bg-amber-50 text-amber-600",
      href: "/mystore/orders?status=PENDING",
    },
    {
      label: "Stok Hampir Habis",
      value: (summary.lowStockProducts ?? 0).toLocaleString("id-ID"),
      note:
        (summary.lowStockProducts ?? 0) > 0
          ? "Perlu restok segera"
          : "Semua stok aman",
      noteClass:
        (summary.lowStockProducts ?? 0) > 0 ? "text-rose-600" : "text-gray-500",
      icon: FiBox,
      iconBg: "bg-rose-50 text-rose-600",
      href: "/mystore/listings?filter=low_stock",
    },
    {
      label: "Total Pelanggan",
      value: (summary.totalCustomers ?? 0).toLocaleString("id-ID"),
      note: "Pembeli yang pernah bertransaksi",
      noteClass: "text-teal-600",
      icon: FiUsers,
      iconBg: "bg-teal-50 text-teal-600",
      href: "/mystore/orders",
    },
  ];

  const quickLinks = [
    {
      title: "Tambah Produk Baru",
      desc: "Unggah barang bekas ke katalog toko",
      href: "/mystore/listings/new",
      icon: FiPlusCircle,
      badge: null as number | null,
    },
    {
      title: "Pesanan Masuk",
      desc: "Proses pesanan & perbarui status",
      href: "/mystore/orders",
      icon: FiShoppingCart,
      badge: summary.pendingOrders > 0 ? summary.pendingOrders : null,
    },
    {
      title: "Ulasan Diterima",
      desc: "Lihat & tanggapi rating pembeli",
      href: "/mystore/reviews",
      icon: FiStar,
      badge: null as number | null,
    },
    {
      title: "Pengaturan Toko",
      desc: "Ubah profil, logo, & lokasi toko",
      href: "/mystore/store-settings",
      icon: FiSettings,
      badge: null as number | null,
    },
  ];

  const alertStyles = {
    info: "bg-sky-50 border-sky-100 text-sky-700",
    warning: "bg-amber-50 border-amber-100 text-amber-700",
    danger: "bg-rose-50 border-rose-100 text-rose-700",
  };

  return (
    <div className="space-y-4">
      {/* Baris Sambutan */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900">
          Selamat datang kembali, {session?.user?.name || "Penjual"}!
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Ringkasan performa dan aktivitas toko Anda di Bekasin.
        </p>
      </div>

      {/* Baris Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:border-teal-200 transition-colors block"
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${card.iconBg}`}
              >
                <card.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-gray-500 truncate">
                  {card.label}
                </p>
                <p className="text-lg sm:text-xl font-bold text-gray-900 mt-0.5 truncate">
                  {card.value}
                </p>
              </div>
            </div>
            <p className={`text-[11px] font-medium mt-3 ${card.noteClass}`}>
              {card.note}
            </p>
          </Link>
        ))}
      </div>

      {/* Grid Bawah (2/3 Aktivitas & Peringatan + 1/3 Aksi Cepat) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        {/* Kolom Kiri: Aktivitas Terbaru & Peringatan */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Aktivitas Terbaru
            </h3>
            <p className="text-xs text-gray-500 mt-0.5 mb-4">
              Catatan transaksi dan pembaruan terbaru di toko Anda.
            </p>

            {summary.recentActivities && summary.recentActivities.length > 0 ? (
              <ul className="divide-y divide-gray-100 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
                {summary.recentActivities.map((activity) => (
                  <li
                    key={activity.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5"
                  >
                    <span className="w-7 h-7 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 mt-0.5">
                      <FiClock className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-800">
                        {activity.description}
                      </p>
                      <span className="block text-[11px] text-gray-400 mt-0.5">
                        {activity.time}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-8 text-center rounded-xl bg-gray-50/70 border border-dashed border-gray-200">
                <p className="text-xs font-medium text-gray-600">
                  Belum ada aktivitas terbaru
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Pesanan dan interaksi pembeli akan muncul di sini.
                </p>
              </div>
            )}
          </div>

          {summary.importantAlerts && summary.importantAlerts.length > 0 && (
            <div className="pt-4 border-t border-gray-100">
              <h4 className="text-xs font-semibold text-gray-900 mb-2.5">
                Peringatan Penting
              </h4>
              <div className="space-y-2">
                {summary.importantAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs ${alertStyles[alert.severity]}`}
                  >
                    <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{alert.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Kolom Kanan: Aksi Cepat */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <h3 className="text-sm font-semibold text-gray-900 mb-0.5">
            Aksi Cepat
          </h3>
          <p className="text-[11px] text-gray-500 mb-3">
            Pintasan ke menu utama pengelolaan toko.
          </p>
          <div className="space-y-2">
            {quickLinks.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="flex items-center justify-between p-2.5 rounded-xl border border-gray-100 hover:border-teal-200 hover:bg-teal-50/40 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                    <item.icon className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-gray-800 truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.badge !== null && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-amber-700">
                      {item.badge}
                    </span>
                  )}
                  <FiArrowRight className="w-3.5 h-3.5 text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
