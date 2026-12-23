"use client";

import { ReactNode, useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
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
  FiLoader,
  FiAlertTriangle,
  FiSidebar,
  FiLayers,
  FiPlusCircle,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface StoreProfile {
  storeName: string;
  logoUrl: string | null;
  slug: string;
  description: string | null;
  bannerUrl: string | null;
  location: string | null;
  contactInfo: Record<string, string> | null;
}

interface StoreNavSection {
  label: string;
  items: { name: string; href: string; icon: IconType }[];
}

const storeNavSections: StoreNavSection[] = [
  {
    label: "OVERVIEW",
    items: [{ name: "Overview Toko", href: "/mystore", icon: FiHome }],
  },
  {
    label: "TOKO & PRODUK",
    items: [
      { name: "Produk Saya", href: "/mystore/listings", icon: FiBox },
      { name: "Pesanan Masuk", href: "/mystore/orders", icon: FiShoppingCart },
      { name: "Material Bekas", href: "/mystore/materials", icon: FiLayers },
      { name: "Ulasan Diterima", href: "/mystore/reviews", icon: FiStar },
    ],
  },
  {
    label: "KEUANGAN & PENGATURAN",
    items: [
      { name: "Pendapatan", href: "/mystore/payouts", icon: FiDollarSign },
      { name: "Analitik Toko", href: "/mystore/analytics", icon: FiBarChart2 },
      {
        name: "Pengaturan Toko",
        href: "/mystore/store-settings",
        icon: FiSettings,
      },
    ],
  },
];

const allNavItems = storeNavSections.flatMap((s) => s.items);

export default function MyStoreLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarVisible, setIsDesktopSidebarVisible] = useState(true);
  const [storeProfile, setStoreProfile] = useState<StoreProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(pathname || "/mystore")}`
      );
      return;
    }
    if (session && session.user?.role !== "SELLER") {
      router.replace("/?error=not_seller");
    }
  }, [status, session, router, pathname]);

  useEffect(() => {
    const fetchStoreProfile = async () => {
      if (status !== "authenticated" || !session?.user?.id) return;
      const cache = useProfileCacheStore.getState();
      const cached = cache.getEntry<StoreProfile>(
        session.user.id,
        "mystore:profile"
      );
      if (cached) {
        setStoreProfile(cached);
        setIsLoadingProfile(false);
        return;
      }
      try {
        const res = await fetch("/api/mystore/store-profile");
        if (res.ok) {
          const data = await res.json();
          setStoreProfile(data);
          cache.setEntry(session.user.id, "mystore:profile", data);
        }
      } catch (error) {
        console.error("Error fetching store profile:", error);
      } finally {
        setIsLoadingProfile(false);
      }
    };

    fetchStoreProfile();
  }, [status, session?.user?.id]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (
    status === "loading" ||
    (status === "authenticated" &&
      session?.user?.role === "SELLER" &&
      isLoadingProfile)
  ) {
    return (
      <div className="flex justify-center w-full items-center min-h-screen bg-[#f8fafb]">
        <FiLoader className="animate-spin text-3xl text-teal-600" />
        <span className="ml-3 text-sm text-gray-600">
          Memuat Dashboard Toko...
        </span>
      </div>
    );
  }

  if (status === "authenticated" && session?.user?.role !== "SELLER") {
    return (
      <div className="flex flex-col w-full justify-center items-center min-h-screen bg-red-50 text-red-700 p-6">
        <FiAlertTriangle className="text-4xl mb-4" />
        <h1 className="text-xl font-semibold text-center">Akses Ditolak</h1>
        <p className="mt-2 text-sm text-center">
          Halaman ini khusus untuk akun Penjual.
        </p>
        <Link
          href="/"
          className="mt-6 px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen w-full text-gray-700 p-6 bg-[#f8fafb]">
        <p className="text-sm text-center">
          Anda perlu login sebagai Penjual untuk mengakses halaman ini.
        </p>
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(pathname || "/mystore")}`}
          className="mt-4 px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          Login
        </Link>
      </div>
    );
  }

  const activeNavTitle =
    allNavItems.find(
      (item) =>
        pathname === item.href ||
        (item.href !== "/mystore" && pathname?.startsWith(item.href))
    )?.name || "Dashboard Toko";

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen w-full flex bg-[#f8fafb] text-gray-800">
      {/* Latar Belakang Mobile */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar Melayang Gradasi Teal */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-auto h-screen p-2.5 transition-all duration-200 flex-shrink-0 ${
          isMobileSidebarOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        } ${isDesktopSidebarVisible ? "w-[244px]" : "md:w-0 md:p-0 md:overflow-hidden"}`}
      >
        <div className="h-full w-56 rounded-2xl bg-gradient-to-b from-teal-600 via-teal-700 to-teal-900 text-white shadow-lg flex flex-col overflow-hidden">
          {/* Header Toko */}
          <div className="flex items-center justify-between px-4 pt-4 pb-3">
            <Link
              href="/mystore"
              className="flex items-center gap-2.5 min-w-0"
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-xs shrink-0 overflow-hidden p-1">
                <Image
                  src={storeProfile?.logoUrl || "/img/bekasin.svg"}
                  alt={storeProfile?.storeName || "Toko Saya"}
                  width={32}
                  height={32}
                  className="w-8 h-8 object-cover rounded-full"
                />
              </span>
              <div className="min-w-0">
                <span className="block text-sm font-bold tracking-tight truncate">
                  {storeProfile?.storeName || "Toko Bekasin"}
                </span>
                {!storeProfile && (
                  <span className="block text-[10px] text-teal-200/80 truncate">
                    Atur profil toko
                  </span>
                )}
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="cursor-pointer md:hidden text-teal-100 hover:text-white p-1 shrink-0"
              aria-label="Tutup menu"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Bagian Navigasi */}
          <nav className="flex-1 overflow-y-auto px-2.5 py-1.5 space-y-4 scrollbar-hide">
            {storeNavSections.map((section) => (
              <div key={section.label}>
                <p className="px-3 mb-1.5 text-[10px] font-semibold tracking-wider text-teal-200/75 uppercase">
                  {section.label}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/mystore" &&
                        pathname?.startsWith(item.href));
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsMobileSidebarOpen(false)}
                        className={`relative flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-xl transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60 ${
                          isActive
                            ? "bg-white/15 text-white before:content-[''] before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:bg-white before:rounded-r-full"
                            : "text-teal-100/85 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <item.icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Footer: Halaman Utama, Profil, & Akun Penjual */}
          <div className="p-2.5 border-t border-white/15 space-y-1">
            <Link
              href="/"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="flex items-center gap-2.5 px-3 py-1.5 text-[13px] font-medium text-teal-100/90 hover:bg-white/10 hover:text-white rounded-xl transition-colors"
            >
              <FiHome className="w-4 h-4 shrink-0" />
              <span className="truncate">Halaman Utama</span>
            </Link>
            <Link
              href="/profile"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="flex items-center gap-2.5 px-3 py-1.5 text-[13px] font-medium text-teal-100/90 hover:bg-white/10 hover:text-white rounded-xl transition-colors"
            >
              <FiUser className="w-4 h-4 shrink-0" />
              <span className="truncate">Profil Saya</span>
            </Link>

            {session?.user && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 mt-1 rounded-xl bg-white/10">
                <div className="flex items-center gap-2 min-w-0">
                  <Image
                    src={session.user.image || "/img/profile/1.png"}
                    alt={session.user.name || "Penjual"}
                    width={28}
                    height={28}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-white/30 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {session.user.name || "Penjual"}
                    </p>
                    <p className="text-[10px] text-teal-100/75 truncate">
                      Penjual
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="cursor-pointer p-1 text-teal-100 hover:text-white hover:bg-white/10 rounded-lg shrink-0"
                  title="Keluar"
                  aria-label="Keluar"
                >
                  <FiLogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Area Konten Utama */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Bilah Atas Melayang */}
        <header className="sticky top-2.5 z-30 mx-3.5 sm:mx-5 mt-2.5 h-14 px-4 sm:px-5 bg-white/95 backdrop-blur-xs border border-gray-100 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="cursor-pointer md:hidden p-1.5 text-gray-500 hover:text-teal-700 hover:bg-gray-100 rounded-lg"
              aria-label="Buka menu"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsDesktopSidebarVisible((prev) => !prev)}
              className="cursor-pointer hidden md:inline-flex p-1.5 text-gray-500 hover:text-teal-700 hover:bg-gray-100 rounded-lg"
              title="Tampilkan / sembunyikan sidebar"
              aria-label="Toggle sidebar"
            >
              <FiSidebar className="w-4 h-4" />
            </button>
            <h1 className="text-sm sm:text-base font-semibold text-gray-800 truncate">
              {activeNavTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center px-1 py-1.5 text-xs font-medium text-gray-600">
              {todayLabel}
            </span>
            <Link
              href="/mystore/listings/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-colors"
            >
              <FiPlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Produk</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-5 overflow-x-hidden">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
