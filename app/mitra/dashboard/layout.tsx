"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import {
  FiHome,
  FiFolder,
  FiUser,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiBox,
  FiBriefcase,
  FiX,
  FiLoader,
  FiSidebar,
  FiPlusCircle,
  FiBell,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import type { Partner as FullPartner } from "@/types/partner";

type Partner = Pick<FullPartner, "id" | "businessName" | "status">;

interface MitraNavSection {
  label: string;
  items: { name: string; href: string; icon: IconType }[];
}

const mitraNavSections: MitraNavSection[] = [
  {
    label: "OVERVIEW",
    items: [{ name: "Overview Mitra", href: "/mitra/dashboard", icon: FiHome }],
  },
  {
    label: "KARYA & LAYANAN",
    items: [
      { name: "Karya", href: "/mitra/dashboard/works", icon: FiFolder },
      { name: "Material", href: "/mitra/dashboard/materials", icon: FiBox },
      { name: "Layanan", href: "/mitra/dashboard/services", icon: FiBriefcase },
    ],
  },
  {
    label: "PENGATURAN",
    items: [
      {
        name: "Pengaturan Mitra",
        href: "/mitra/dashboard/profile",
        icon: FiSettings,
      },
      {
        name: "Notifikasi",
        href: "/mitra/dashboard/settings",
        icon: FiBell,
      },
    ],
  },
];

const allNavItems = mitraNavSections.flatMap((s) => s.items);

export default function MitraDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [partner, setPartner] = useState<Partner | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarVisible, setIsDesktopSidebarVisible] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(pathname || "/mitra/dashboard")}`
      );
      return;
    }

    const fetchPartnerData = async () => {
      try {
        const response = await fetch("/api/mitra/dashboard");
        const data = await response.json();

        if (!response.ok) {
          if (response.status === 404) {
            router.replace("/mitra/register");
            return;
          }
          throw new Error(data.error || "Failed to fetch partner data");
        }

        setPartner(data.partner);
      } catch (error) {
        console.error("Error fetching partner data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (status === "authenticated") {
      fetchPartnerData();
    }
  }, [status, router, pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (status === "loading" || isLoading) {
    return (
      <div className="flex justify-center w-full items-center min-h-screen bg-[#f8fafb]">
        <FiLoader className="animate-spin text-3xl text-teal-600" />
        <span className="ml-3 text-sm text-gray-600">
          Memuat Dashboard Mitra...
        </span>
      </div>
    );
  }

  if (!partner) {
    return null;
  }

  const activeNavTitle =
    allNavItems.find(
      (item) =>
        pathname === item.href ||
        (item.href !== "/mitra/dashboard" && pathname?.startsWith(item.href))
    )?.name || "Dashboard Mitra";

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  const statusLabel =
    partner.status === "APPROVED"
      ? "Terverifikasi"
      : partner.status === "PENDING"
        ? "Menunggu Verifikasi"
        : "Ditolak";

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
          {/* Header Mitra */}
          <div className="flex items-center justify-between px-4 pt-4 pb-3">
            <Link
              href="/mitra/dashboard"
              className="flex items-center gap-2.5 min-w-0"
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-xs shrink-0 overflow-hidden p-1">
                <Image
                  src={session?.user?.image || "/img/bekasin.svg"}
                  alt={partner.businessName}
                  width={32}
                  height={32}
                  className="w-8 h-8 object-cover rounded-full"
                />
              </span>
              <div className="min-w-0">
                <span className="block text-sm font-bold tracking-tight truncate">
                  {partner.businessName}
                </span>
                <span className="block text-[10px] text-teal-200/85 truncate">
                  {statusLabel}
                </span>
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
          <nav className="flex-1 overflow-y-auto px-2.5 py-1.5 space-y-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {mitraNavSections.map((section) => (
              <div key={section.label}>
                <p className="px-3 mb-1.5 text-[10px] font-semibold tracking-wider text-teal-200/75 uppercase">
                  {section.label}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/mitra/dashboard" &&
                        pathname?.startsWith(item.href));
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsMobileSidebarOpen(false)}
                        className={`relative flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-xl transition-colors focus:outline-none ${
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

          {/* Footer Sidebar */}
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
                    alt={session.user.name || "Mitra"}
                    width={28}
                    height={28}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-white/30 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {session.user.name || "Mitra"}
                    </p>
                    <p className="text-[10px] text-teal-100/75 truncate">
                      Mitra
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
              href="/mitra/dashboard/works/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-colors"
            >
              <FiPlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Karya</span>
            </Link>
          </div>
        </header>

        {/* Konten Halaman */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 min-w-0">{children}</main>
      </div>
    </div>
  );
}
