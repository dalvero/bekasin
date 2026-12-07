// app/mystore/layout.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { ReactNode, useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  FiHome,
  FiBox,
  FiShoppingCart,
  FiBarChart2,
  FiDollarSign,
  FiSettings,
  FiStar,
  FiLogOut,
  FiMenu,
  FiX,
  FiUser,
  FiBell,
  FiLoader, // Menggunakan FiLoader yang benar
} from "react-icons/fi";

// Interface untuk data toko
interface StoreProfile {
  storeName: string;
  logoUrl: string | null;
  slug: string;
  description: string | null;
  bannerUrl: string | null;
  location: string | null;
  contactInfo: Record<string, string> | null;
}

// Definisi item navigasi sidebar
const navigationItems = [
  { name: "Dasbor", href: "/mystore", icon: FiHome },
  { name: "Produk Saya", href: "/mystore/listings", icon: FiBox },
  { name: "Pesanan Masuk", href: "/mystore/orders", icon: FiShoppingCart },
  { name: "Materials", href: "/mystore/materials", icon: FiBox },
  { name: "Pendapatan", href: "/mystore/payouts", icon: FiDollarSign },
  { name: "Analitik Toko", href: "/mystore/analytics", icon: FiBarChart2 },
  { name: "Ulasan Diterima", href: "/mystore/reviews", icon: FiStar },
  // { name: 'Pesan Pembeli', href: '/mystore/messages', icon: FiMail }, // Aktifkan jika ada fitur chat
  {
    name: "Pengaturan Toko",
    href: "/mystore/store-settings",
    icon: FiSettings,
  },
];

export default function MyStoreLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [storeProfile, setStoreProfile] = useState<StoreProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  // Fetch store profile data
  useEffect(() => {
    const fetchStoreProfile = async () => {
      if (status === "authenticated" && session?.user?.id) {
        try {
          const res = await fetch("/api/mystore/store-profile");
          if (!res.ok) {
            throw new Error("Failed to fetch store profile");
          }
          const data = await res.json();
          setStoreProfile(data);
        } catch (error) {
          console.error("Error fetching store profile:", error);
        } finally {
          setIsLoadingProfile(false);
        }
      }
    };

    fetchStoreProfile();
  }, [status, session?.user?.id]);

  // Authentication check
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/mystore");
    } else if (status === "authenticated" && session?.user?.role !== "SELLER") {
      router.replace("/?error=not_seller");
    }
  }, [status, session, router]);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/signout", {
        method: "POST",
      });
      if (res.ok) {
        router.push("/");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Show loading state
  if (
    status === "loading" ||
    (status === "authenticated" && isLoadingProfile)
  ) {
    return (
      <div className="min-h-screen w-full mt-15 flex items-center justify-center bg-gray-100 py-10">
        <div className="text-center">
          <FiLoader className="w-12 h-12 animate-spin text-teal-600 mx-auto" />
          <p className="mt-3 text-gray-700 text-lg">
            Memuat Dashboard Penjual...
          </p>
        </div>
      </div>
    );
  }

  // Show nothing if not authenticated or not a seller
  if (
    status === "unauthenticated" ||
    (session && session.user?.role !== "SELLER")
  ) {
    return null;
  }

  return (
    <div className="flex h-screen w-full bg-gradient-to-br from-sky-50 to-teal-100 overflow-hidden mt-14">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:static lg:inset-0 flex flex-col`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 flex-shrink-0">
          <Link href="/mystore/store-settings" legacyBehavior>
            <a className="flex items-center gap-2">
              <div className="relative w-8 h-8">
                <Image
                  src={storeProfile?.logoUrl || "/img/default.jpg"}
                  alt="Logo Toko"
                  fill
                  sizes="32px"
                  className="object-contain rounded-full"
                />
              </div>
              <div>
                <span className="font-semibold sm:text-sm text-gray-800">
                  {storeProfile?.storeName || "Toko Belum Diatur"}
                </span>
                {!storeProfile && (
                  <span className="block text-xs text-red-500">
                    Klik untuk mengatur profil toko
                  </span>
                )}
              </div>
            </a>
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
            aria-label="Tutup menu"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navigationItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/mystore" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-all duration-150 ease-in-out
                  ${
                    isActive
                      ? "bg-teal-600 text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
              >
                <item.icon
                  className={`mr-5 flex-shrink-0 h-5 w-5 ${
                    isActive
                      ? "text-white"
                      : "text-gray-400 group-hover:text-gray-500"
                  }`}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200 flex-shrink-0">
          <Link
            href="/profile"
            onClick={() => setIsSidebarOpen(false)}
            className="group w-full flex items-center px-3 py-2 mb-2 text-xs rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all"
            title="Kembali ke Profil Pengguna"
          >
            <FiUser className="mr-2 h-4 w-4" /> Profil Saya
          </Link>
          <button
            onClick={handleLogout}
            className="group w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-md text-red-600 hover:bg-red-50 hover:text-red-800 transition-all"
          >
            <FiLogOut
              className="mr-3 flex-shrink-0 h-5 w-5"
              aria-hidden="true"
            />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 bg-opacity-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        ></div>
      )}

      {/* Main Content */}
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        {/* Header */}
        <header className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow-md lg:shadow-none lg:border-b lg:border-gray-200">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-teal-500 lg:hidden"
            aria-label="Buka menu"
          >
            <FiMenu size={24} />
          </button>
          <div className="flex-1 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-medium text-gray-700 truncate capitalize">
                {pathname?.split("/").pop()?.replace("-", " ") || "Dasbor"}
              </h1>
            </div>
            <div className="ml-4 flex items-center md:ml-6">
              <button className="p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500">
                <span className="sr-only">Lihat notifikasi</span>
                <FiBell size={20} />
              </button>
              <div className="ml-3 relative">
                <span className="text-sm text-gray-700 font-medium">
                  Hi, {session?.user?.name || "Penjual"}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
