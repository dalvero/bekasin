// app/mystore/page.tsx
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
  FiTrendingUp,
  FiPackage,
  FiPlusCircle,
} from "react-icons/fi";

// Interface untuk data ringkasan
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

// Komponen Kartu Statistik
const StatCard = ({
  title,
  value,
  icon,
  color = "blue",
  unit = "",
  link,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color?: "blue" | "green" | "yellow" | "red" | "indigo";
  unit?: string;
  link?: string;
}) => {
  const colorClasses = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    red: "bg-red-500",
    indigo: "bg-indigo-500",
  };
  const bgColorClass = colorClasses[color] || "bg-gray-500";

  const cardContent = (
    <div className="bg-white p-5 rounded-xl shadow-lg hover:shadow-xl transition-shadow border-l-4 border-current text-current">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
            {title}
          </p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">
            {unit}
            {typeof value === "number" ? value.toLocaleString("id-ID") : value}
          </p>
        </div>
        <div className={`p-3 rounded-full text-white ${bgColorClass}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return link ? (
    <Link href={link} legacyBehavior>
      <a className={`text-${color}-600 block`}>{cardContent}</a>
    </Link>
  ) : (
    <div className={`text-${color}-600`}>{cardContent}</div>
  );
};

// Komponen Tampilan Kosong
const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLink,
  actionText,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  actionLink?: string;
  actionText?: string;
}) => (
  <div className="text-center py-8 px-4">
    <Icon className="mx-auto h-12 w-12 text-gray-400" />
    <h3 className="mt-2 text-sm font-medium text-gray-900">{title}</h3>
    <p className="mt-1 text-sm text-gray-500">{description}</p>
    {actionLink && actionText && (
      <div className="mt-6">
        <Link
          href={actionLink}
          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
        >
          <FiPlusCircle className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          {actionText}
        </Link>
      </div>
    )}
  </div>
);

export default function MyStoreDashboardPage() {
  const { data: session, status } = useSession();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSummary() {
      if (status !== "authenticated" || !session?.user?.id) {
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/mystore/summary");
        if (!res.ok) {
          if (res.status === 404) {
            setSummary(null);
            return;
          }
          throw new Error("Gagal memuat ringkasan dasbor");
        }
        const data: DashboardSummary = await res.json();
        setSummary(data);
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat data."
        );
        console.error("Fetch dashboard summary error:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSummary();
  }, [status, session?.user?.id]);

  // Skeleton Loading
  if (isLoading) {
    return (
      <div className="animate-pulse space-y-8">
        {/* Skeleton Kartu Statistik */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white p-5 rounded-xl shadow-lg">
              <div className="flex justify-between items-start">
                <div className="w-2/3 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                </div>
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
        {/* Skeleton Widget Lain */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 bg-white rounded-xl shadow-lg p-5">
            <div className="h-6 bg-gray-300 rounded w-1/4 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>
          </div>
          <div className="lg:col-span-1 h-64 bg-white rounded-xl shadow-lg p-5">
            <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tampilan Error
  if (error) {
    return (
      <div className="text-center py-10">
        <div className="inline-flex items-center p-4 text-red-600 bg-red-100 rounded-md shadow">
          <FiAlertCircle className="w-5 h-5 mr-2" />
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  // Tampilan Kosong - Belum Ada Data
  if (!isLoading && !summary) {
    return (
      <div className="space-y-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <EmptyState
            icon={FiPackage}
            title="Belum Ada Data Toko"
            description="Mulai dengan menambahkan produk pertama Anda ke toko"
            actionLink="/mystore/listings/new"
            actionText="Tambah Produk Pertama"
          />
        </div>
      </div>
    );
  }

  // Tampilan Utama Dasbor
  return (
    <div className="space-y-8">
      {/* Kartu Statistik Utama */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Penjualan Hari Ini"
          value={summary?.todaySales ?? 0}
          icon={<FiDollarSign size={24} />}
          color="green"
          unit="Rp "
          link="/mystore/sales-report"
        />
        <StatCard
          title="Pesanan Pending"
          value={summary?.pendingOrders ?? 0}
          icon={<FiShoppingCart size={24} />}
          color="yellow"
          link="/mystore/orders?status=pending"
        />
        <StatCard
          title="Stok Hampir Habis"
          value={summary?.lowStockProducts ?? 0}
          icon={<FiBox size={24} />}
          color="red"
          link="/mystore/listings?filter=low_stock"
        />
        <StatCard
          title="Total Pelanggan"
          value={summary?.totalCustomers ?? 0}
          icon={<FiUsers size={24} />}
          color="indigo"
        />
      </div>

      {/* Widget Lain */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Aktivitas Terbaru */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            Aktivitas Terbaru
          </h2>
          {summary?.recentActivities && summary.recentActivities.length > 0 ? (
            <ul className="space-y-3 divide-y divide-gray-100 max-h-60 overflow-y-auto pr-2 scrollbar-thin">
              {summary.recentActivities.map((activity) => (
                <li key={activity.id} className="pt-3 first:pt-0">
                  <p className="text-sm text-gray-700">
                    {activity.description}
                    <span className="block text-xs text-gray-500 mt-0.5">
                      {activity.time}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-8">
              <EmptyState
                icon={FiTrendingUp}
                title="Belum Ada Aktivitas"
                description="Aktivitas toko Anda akan muncul di sini"
              />
            </div>
          )}
        </div>

        {/* Peringatan Penting */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            Peringatan Penting
          </h2>
          {summary?.importantAlerts && summary.importantAlerts.length > 0 ? (
            <ul className="space-y-3">
              {summary.importantAlerts.map((alert) => (
                <li
                  key={alert.id}
                  className={`p-3 rounded-lg text-sm ${
                    alert.severity === "danger"
                      ? "bg-red-50 text-red-700"
                      : alert.severity === "warning"
                        ? "bg-yellow-50 text-yellow-700"
                        : "bg-blue-50 text-blue-700"
                  }`}
                >
                  {alert.message}
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-4">
              <EmptyState
                icon={FiAlertCircle}
                title="Tidak Ada Peringatan"
                description="Semua terlihat baik-baik saja"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
