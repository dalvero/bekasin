// app/profile/page.tsx
"use client";

import { useSession } from "next-auth/react";
import {
  FiActivity,
  FiGift,
  FiStar,
  FiPackage,
  FiHeart,
  FiSettings,
  FiShoppingBag,
} from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface ActivityItem {
  id: number | string;
  type: string;
  description: string;
  time: string;
}

interface DeliveryItem {
  id: string;
  item: string;
  eta: string;
  status: string;
}

interface UserStats {
  orders: number;
  reviews: number;
  wishlist: number;
}

interface OverviewCache {
  stats: UserStats;
  activities: ActivityItem[];
  deliveries: DeliveryItem[];
}

const QUICK_ACTIONS = [
  {
    id: "orders",
    title: "Pesanan",
    icon: FiShoppingBag,
    href: "/profile/orders",
    color: "bg-blue-500",
  },
  {
    id: "wishlist",
    title: "Wishlist",
    icon: FiHeart,
    href: "/profile/wishlist",
    color: "bg-pink-500",
  },
  {
    id: "settings",
    title: "Pengaturan",
    icon: FiSettings,
    href: "/profile/setting",
    color: "bg-teal-600",
  },
];

export default function ProfileOverviewPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);

  const cached = getCache<OverviewCache>(userId, "overview");
  const [stats, setStats] = useState<UserStats>(
    cached?.stats ?? { orders: 0, reviews: 0, wishlist: 0 }
  );
  const [activities, setActivities] = useState<ActivityItem[]>(
    cached?.activities ?? []
  );
  const [deliveries, setDeliveries] = useState<DeliveryItem[]>(
    cached?.deliveries ?? []
  );
  const [isLoading, setIsLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    const existing = getCache<OverviewCache>(userId, "overview");
    if (existing) {
      setStats(existing.stats);
      setActivities(existing.activities);
      setDeliveries(existing.deliveries);
      setIsLoading(false);
    }

    const controller = new AbortController();
    const fetchUserData = async () => {
      try {
        if (!existing) setIsLoading(true);

        const [statsRes, activitiesRes, deliveriesRes] = await Promise.all([
          fetch("/api/profile/stats", { signal: controller.signal }),
          fetch("/api/profile/activities", { signal: controller.signal }),
          fetch("/api/profile/deliveries", { signal: controller.signal }),
        ]);

        const [statsData, activitiesData, deliveriesData] = await Promise.all([
          statsRes.ok ? statsRes.json() : { orders: 0, reviews: 0, wishlist: 0 },
          activitiesRes.ok ? activitiesRes.json() : { activities: [] },
          deliveriesRes.ok ? deliveriesRes.json() : { deliveries: [] },
        ]);

        const nextStats: UserStats = {
          orders: statsData.orders ?? 0,
          reviews: statsData.reviews ?? 0,
          wishlist: statsData.wishlist ?? 0,
        };
        const nextActivities: ActivityItem[] = activitiesData.activities || [];
        const nextDeliveries: DeliveryItem[] = deliveriesData.deliveries || [];

        setStats(nextStats);
        setActivities(nextActivities);
        setDeliveries(nextDeliveries);
        setCache<OverviewCache>(userId, "overview", {
          stats: nextStats,
          activities: nextActivities,
          deliveries: nextDeliveries,
        });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        console.error("Error fetching user data:", err);
        if (!existing) setError("Terjadi kesalahan saat mengambil data.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchUserData();
    return () => controller.abort();
  }, [userId, getCache, setCache]);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="bg-gradient-to-r from-teal-600 to-teal-700 rounded-lg h-24 sm:h-28 relative">
          <div className="absolute -bottom-7 left-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gray-300 border-4 border-white" />
          </div>
        </div>
        <div className="pt-6 space-y-2">
          <div className="h-5 w-40 bg-gray-200 rounded" />
          <div className="h-3.5 w-32 bg-gray-200 rounded" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-100 rounded-lg h-16" />
          ))}
        </div>
        <div className="bg-gray-100 rounded-lg h-24" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-100 rounded-lg h-36" />
          <div className="bg-gray-100 rounded-lg h-36" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Profil */}
      <div className="relative rounded-lg bg-gradient-to-r from-teal-600 to-teal-700 h-24 sm:h-28">
        <div className="absolute -bottom-7 left-4 z-10">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-4 border-white overflow-hidden bg-white shadow-sm">
            <Image
              src={session?.user?.image || "/img/profile/1.png"}
              alt="Profile"
              width={64}
              height={64}
              className="object-cover w-full h-full"
            />
          </div>
        </div>
      </div>

      {/* Info Profil */}
      <div className="pt-5">
        <h1 className="text-base sm:text-lg font-bold text-gray-800">
          {session?.user?.name || "Pengguna"}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500">
          {session?.user?.email}
        </p>
      </div>

      {/* Aksi Cepat */}
      <div className="grid grid-cols-3 gap-3">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.id}
              href={action.href}
              className="flex items-center justify-center gap-2.5 p-3 bg-gray-50 hover:bg-gray-100/80 border border-gray-100 rounded-lg transition-colors"
            >
              <div className={`${action.color} p-2 rounded-lg text-white`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-gray-700">
                {action.title}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Statistik Pengguna */}
      <div className="rounded-lg border border-gray-100 p-4">
        <h2 className="text-sm font-semibold text-gray-800 mb-3">
          Statistik Anda
        </h2>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="flex justify-center text-teal-600 mb-1">
              <FiPackage className="w-4 h-4" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-gray-800">
              {stats.orders}
            </div>
            <div className="text-xs text-gray-500">Pesanan</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="flex justify-center text-amber-500 mb-1">
              <FiStar className="w-4 h-4" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-gray-800">
              {stats.reviews}
            </div>
            <div className="text-xs text-gray-500">Ulasan</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="flex justify-center text-pink-500 mb-1">
              <FiHeart className="w-4 h-4" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-gray-800">
              {stats.wishlist}
            </div>
            <div className="text-xs text-gray-500">Wishlist</div>
          </div>
        </div>
      </div>

      {/* Grid Aktivitas dan Pengiriman */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-gray-100 p-4">
          <h2 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
            <FiActivity className="mr-2 text-teal-600 w-4 h-4" />
            Aktivitas Terbaru
          </h2>
          {error ? (
            <p className="text-xs text-red-500">{error}</p>
          ) : activities.length > 0 ? (
            <ul className="space-y-2.5">
              {activities.map((activity) => (
                <li key={activity.id} className="flex items-start space-x-2.5">
                  <div className="flex-shrink-0 w-1.5 h-1.5 mt-1.5 rounded-full bg-teal-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-gray-700 break-words">
                      {activity.description}
                    </p>
                    <span className="text-[11px] text-gray-400">
                      {activity.time}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs sm:text-sm text-gray-500">
              Belum ada aktivitas.
            </p>
          )}
        </div>

        <div className="rounded-lg border border-gray-100 p-4">
          <h2 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
            <FiGift className="mr-2 text-emerald-600 w-4 h-4" />
            Pengiriman Mendatang
          </h2>
          {deliveries.length > 0 ? (
            <ul className="space-y-2.5">
              {deliveries.map((delivery) => (
                <li key={delivery.id} className="p-2.5 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 text-xs sm:text-sm break-words">
                        {delivery.item}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        ETA: {delivery.eta}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 text-[11px] font-medium bg-emerald-100 text-emerald-800 rounded-full whitespace-nowrap">
                      {delivery.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs sm:text-sm text-gray-500">
              Tidak ada pengiriman yang sedang berlangsung.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
