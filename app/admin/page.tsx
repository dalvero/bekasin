"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";
import {
  FiBarChart2,
  FiUsers,
  FiPackage,
  FiClock,
  FiArrowRight,
  FiBookOpen,
  FiImage,  
} from "react-icons/fi";

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalGmv: number;
  pendingSellerApps: number;
  pendingPartnerApps: number;
  pendingApplications: number;
}

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedStats = getCache<DashboardStats>(userId, "admin:stats");

  const [stats, setStats] = useState<DashboardStats>(
    cachedStats ?? {
      totalUsers: 0,
      totalProducts: 0,
      totalGmv: 0,
      pendingSellerApps: 0,
      pendingPartnerApps: 0,
      pendingApplications: 0,
    }
  );
  const [loading, setLoading] = useState(!cachedStats);

  useEffect(() => {
    if (!userId) return;
    const existing = getCache<DashboardStats>(userId, "admin:stats");
    if (existing) {
      setStats(existing);
      setLoading(false);
    }

    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch("/api/admin/stats", {
          signal: controller.signal,
        });
        if (response.ok) {
          const data: DashboardStats = await response.json();
          setStats(data);
          setCache<DashboardStats>(userId, "admin:stats", data);
        }
      } catch (error) {
        if ((error as Error)?.name !== "AbortError") {
          console.error("Error fetching stats:", error);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [userId, getCache, setCache]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);

  const statCards = [
    {
      label: "Total User",
      value: stats.totalUsers.toLocaleString("id-ID"),
      note: "Pengguna terdaftar",
      noteClass: "text-teal-600",
      icon: FiUsers,
      iconBg: "bg-teal-50 text-teal-600",
    },
    {
      label: "Total Produk",
      value: stats.totalProducts.toLocaleString("id-ID"),
      note: "Barang di katalog",
      noteClass: "text-emerald-600",
      icon: FiPackage,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Transaksi (GMV)",
      value: formatCurrency(stats.totalGmv),
      note: "Perputaran transaksi platform",
      noteClass: "text-sky-600",
      icon: FiBarChart2,
      iconBg: "bg-sky-50 text-sky-600",
    },
    {
      label: "Pengajuan Pending",
      value: stats.pendingApplications.toLocaleString("id-ID"),
      note:
        stats.pendingApplications > 0
          ? `${stats.pendingSellerApps} Seller · ${stats.pendingPartnerApps} Mitra`
          : "Tidak ada antrean",
      noteClass:
        stats.pendingApplications > 0 ? "text-amber-600" : "text-gray-500",
      icon: FiClock,
      iconBg: "bg-amber-50 text-amber-600",
    },
  ];

  const maxMetric = Math.max(
    stats.totalUsers,
    stats.totalProducts,
    stats.pendingApplications,
    1
  );

  const distributionBars = [
    {
      label: "Total User",
      count: stats.totalUsers,
      percent: Math.round((stats.totalUsers / maxMetric) * 100),
      barClass: "bg-teal-500",
    },
    {
      label: "Total Produk",
      count: stats.totalProducts,
      percent: Math.round((stats.totalProducts / maxMetric) * 100),
      barClass: "bg-emerald-500",
    },
    {
      label: "Pengajuan Pending (Seller & Mitra)",
      count: stats.pendingApplications,
      percent: Math.round((stats.pendingApplications / maxMetric) * 100),
      barClass: "bg-amber-400",
    },
  ];

  const quickLinks = [
    {
      title: "Aplikasi Seller",
      desc: "Tinjau pengajuan toko baru",
      href: "/admin/seller-applications",
      icon: FiUsers,
      badge: stats.pendingSellerApps > 0 ? stats.pendingSellerApps : null,
    },
    {
      title: "Aplikasi Mitra",
      desc: "Kelola pendaftaran mitra kreatif",
      href: "/admin/partner-applications",
      icon: FiUsers,
      badge: stats.pendingPartnerApps > 0 ? stats.pendingPartnerApps : null,
    },
    {
      title: "Artikel",
      desc: "Tulis & kelola konten edukasi",
      href: "/admin/article",
      icon: FiBookOpen,
      badge: null,
    },
    {
      title: "Banner",
      desc: "Atur banner promo beranda",
      href: "/admin/banner",
      icon: FiImage,
      badge: null,
    },
  ];

  if (loading) {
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

  return (
    <div className="space-y-4">
      {/* Baris Sambutan */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900">
          Selamat datang kembali, {session?.user?.name || "Admin"}!
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Ringkasan performa dan aktivitas platform Bekasin.
        </p>
      </div>

      {/* Baris Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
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
          </div>
        ))}
      </div>

      {/* Grid Bawah (2/3 Ringkasan + 1/3 Aksi Cepat) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        {/* Kartu Utama Kiri: Ringkasan Platform */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-semibold text-gray-900">
                Ringkasan Data Platform
              </h3>              
            </div>
            <p className="text-xs text-gray-500 mb-5">
              Perbandingan langsung jumlah pengguna, produk aktif, dan antrean
              verifikasi dari database.
            </p>

            <div className="space-y-4">
              {distributionBars.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-gray-700">
                      {item.label}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {item.count.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.barClass}`}
                      style={{
                        width: `${item.count === 0 ? 0 : Math.max(item.percent, 6)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Tautan Cepat */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <h3 className="text-sm font-semibold text-gray-900 mb-0.5">
            Aksi Cepat
          </h3>
          <p className="text-[11px] text-gray-500 mb-3">
            Pintasan ke menu manajemen utama.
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
