"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import {
  FiFolder,
  FiEye,
  FiStar,
  FiMessageSquare,
  FiPlusCircle,
  FiBox,
  FiBriefcase,
  FiUser,
  FiArrowRight,
  FiAlertCircle,
} from "react-icons/fi";
import type { PartnerWork as Work } from "@/types/partner";

interface DashboardStatsResponse {
  stats: {
    totalWorks: number;
    totalReviews: number;
    averageRating: number;
    totalViews: number;
  };
  recentWorks: Work[];
}

export default function MitraDashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("/api/mitra/dashboard/stats");
        const json = await response.json();
        if (!response.ok) {
          throw new Error(json.error || "Gagal memuat data dashboard");
        }
        setData(json);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat data dashboard"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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

  if (error || !data) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-6 text-center shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <div className="inline-flex items-center gap-2 text-sm text-red-600 bg-red-50 px-4 py-2.5 rounded-xl">
          <FiAlertCircle className="w-4 h-4 shrink-0" />
          <span>{error || "Terjadi kesalahan saat memuat data."}</span>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Karya",
      value: String(data.stats?.totalWorks ?? 0),
      note: "Portofolio dipublikasikan",
      noteClass: "text-teal-600",
      icon: FiFolder,
      iconBg: "bg-teal-50 text-teal-600",
      href: "/mitra/dashboard/works",
    },
    {
      label: "Total Views",
      value: String(data.stats?.totalViews ?? 0),
      note: "Tayangan karya Anda",
      noteClass: "text-sky-600",
      icon: FiEye,
      iconBg: "bg-sky-50 text-sky-600",
      href: "/mitra/dashboard/works",
    },
    {
      label: "Rating Rata-rata",
      value: (data.stats?.averageRating ?? 0).toFixed(1),
      note: "Penilaian dari klien",
      noteClass: "text-amber-600",
      icon: FiStar,
      iconBg: "bg-amber-50 text-amber-600",
      href: "/mitra/dashboard/profile",
    },
    {
      label: "Total Ulasan",
      value: String(data.stats?.totalReviews ?? 0),
      note: "Ulasan diterima",
      noteClass: "text-emerald-600",
      icon: FiMessageSquare,
      iconBg: "bg-emerald-50 text-emerald-600",
      href: "/mitra/dashboard/profile",
    },
  ];

  const quickActions = [
    {
      title: "Tambah Karya Baru",
      desc: "Unggah portofolio terbaru Anda",
      href: "/mitra/dashboard/works/new",
      icon: FiPlusCircle,
    },
    {
      title: "Kelola Material",
      desc: "Atur kebutuhan material proyek",
      href: "/mitra/dashboard/materials",
      icon: FiBox,
    },
    {
      title: "Kelola Layanan",
      desc: "Perbarui jasa yang ditawarkan",
      href: "/mitra/dashboard/services",
      icon: FiBriefcase,
    },
    {
      title: "Profil Mitra",
      desc: "Ubah info usaha & lokasi peta",
      href: "/mitra/dashboard/profile",
      icon: FiUser,
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900">
          Selamat datang kembali, {session?.user?.name || "Mitra"}!
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Ringkasan karya, layanan, dan aktivitas usaha Anda di Bekasin.
        </p>
      </div>

      {/* 4 Kartu Statistik Compact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:border-teal-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${card.iconBg}`}
              >
                <card.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 truncate">{card.label}</p>
                <p className="text-lg font-bold text-gray-900 leading-tight mt-0.5">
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

      {/* Karya Terbaru (2/3) + Aksi Cepat (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        <section className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Karya Terbaru</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Portofolio terakhir yang Anda unggah.
              </p>
            </div>
            <Link
              href="/mitra/dashboard/works"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700"
            >
              Lihat Semua
              <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {data.recentWorks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.recentWorks.slice(0, 4).map((work) => (
                <Link
                  key={work.id}
                  href={`/mitra/dashboard/works/${work.id}/edit`}
                  className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-100 hover:border-teal-200 transition-colors"
                >
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                    <Image
                      src={work.images[0] || "/images/placeholder-product.svg"}
                      alt={work.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-gray-900 truncate">
                      {work.title}
                    </p>
                    <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                      {work.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 border border-dashed border-gray-200 rounded-xl">
              <FiFolder className="mx-auto h-8 w-8 text-gray-300 mb-2" />
              <p className="text-xs font-medium text-gray-700">
                Belum ada karya
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5 mb-3">
                Mulai tambahkan karya pertama Anda.
              </p>
              <Link
                href="/mitra/dashboard/works/new"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium"
              >
                <FiPlusCircle className="w-3.5 h-3.5" />
                Tambah Karya
              </Link>
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <h3 className="text-sm font-bold text-gray-900">Aksi Cepat</h3>
          <p className="text-xs text-gray-500 mt-0.5 mb-3">
            Pintasan ke menu utama pengelolaan mitra.
          </p>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                href={action.href}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 hover:bg-teal-50 border border-gray-100 hover:border-teal-200 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-white text-teal-600 flex items-center justify-center border border-gray-100 shrink-0">
                    <action.icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">
                      {action.title}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {action.desc}
                    </p>
                  </div>
                </div>
                <FiArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
