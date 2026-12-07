"use client";

import { ReactNode, useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  FiUsers,
  FiBookOpen,
  FiMap,
  FiHome,
  FiAlertTriangle,
  FiLoader,
  FiMenu,
  FiX,
  FiImage,
  FiMail,
  FiSidebar,
  FiLogOut,  
} from "react-icons/fi";
import type { IconType } from "react-icons";

interface AdminNavSection {
  label: string;
  items: { name: string; href: string; icon: IconType }[];
}

const adminNavSections: AdminNavSection[] = [
  {
    label: "OVERVIEW",
    items: [{ name: "Overview Admin", href: "/admin", icon: FiHome }],
  },
  {
    label: "MANAJEMEN",
    items: [
      {
        name: "Aplikasi Seller",
        href: "/admin/seller-applications",
        icon: FiUsers,
      },
      {
        name: "Aplikasi Mitra",
        href: "/admin/partner-applications",
        icon: FiUsers,
      },
      { name: "Artikel", href: "/admin/article", icon: FiBookOpen },
      { name: "Kecamatan", href: "/admin/kecamatan", icon: FiMap },
    ],
  },
  {
    label: "KONTEN & PESAN",
    items: [
      { name: "Banner", href: "/admin/banner", icon: FiImage },
      { name: "Messages", href: "/admin/messages", icon: FiMail },
    ],
  },
];

const allNavItems = adminNavSections.flatMap((s) => s.items);

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarVisible, setIsDesktopSidebarVisible] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(pathname || "/admin")}`
      );
      return;
    }
    if (session && session.user?.role !== "ADMIN") {
      router.replace("/?error=admin_only");
    }
  }, [status, session, router, pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (status === "loading") {
    return (
      <div className="flex justify-center w-full items-center min-h-screen bg-[#f8fafb]">
        <FiLoader className="animate-spin text-3xl text-teal-600" />
        <span className="ml-3 text-sm text-gray-600">Memuat Area Admin...</span>
      </div>
    );
  }

  if (status === "authenticated" && session?.user?.role !== "ADMIN") {
    return (
      <div className="flex flex-col w-full justify-center items-center min-h-screen bg-red-50 text-red-700 p-6">
        <FiAlertTriangle className="text-4xl mb-4" />
        <h1 className="text-xl font-semibold text-center">Akses Ditolak</h1>
        <p className="mt-2 text-sm text-center">
          Anda tidak memiliki izin untuk mengakses halaman ini.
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
          Anda perlu login sebagai Admin untuk mengakses halaman ini.
        </p>
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(pathname || "/admin")}`}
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
        (item.href !== "/admin" && pathname?.startsWith(item.href))
    )?.name || "Dashboard Admin";

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen w-full flex bg-[#f8fafb] text-gray-800">
      {/* Mobile Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Floating Rounded Teal Gradient Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-auto h-screen p-2.5 transition-all duration-200 flex-shrink-0 ${
          isMobileSidebarOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        } ${isDesktopSidebarVisible ? "w-[244px]" : "md:w-0 md:p-0 md:overflow-hidden"}`}
      >
        <div className="h-full w-56 rounded-2xl bg-gradient-to-b from-teal-600 via-teal-700 to-teal-900 text-white shadow-lg flex flex-col overflow-hidden">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-4 pt-4 pb-3">
            <Link
              href="/admin"
              className="flex items-center gap-2.5"
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-xs shrink-0 overflow-hidden p-1">
                <Image
                  src="/img/bekasin.svg"
                  alt="Bekasin"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain"
                />
              </span>
              <span className="text-base font-bold tracking-tight">
                Admin Bekasin
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="cursor-pointer md:hidden text-teal-100 hover:text-white p-1"
              aria-label="Tutup menu"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Sections */}
          <nav className="flex-1 overflow-y-auto px-2.5 py-1.5 space-y-4 scrollbar-hide">
            {adminNavSections.map((section) => (
              <div key={section.label}>
                <p className="px-3 mb-1.5 text-[10px] font-semibold tracking-wider text-teal-200/75 uppercase">
                  {section.label}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/admin" &&
                        pathname?.startsWith(item.href));
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsMobileSidebarOpen(false)}
                        className={`relative flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-xl transition-colors ${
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

          {/* Footer: Situs Utama + Admin Profile */}
          <div className="p-2.5 border-t border-white/15 space-y-1.5">
            <Link
              href="/"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="flex items-center gap-2.5 px-3 py-1.5 text-[13px] font-medium text-teal-100/90 hover:bg-white/10 hover:text-white rounded-xl transition-colors"
            >
              <FiHome className="w-4 h-4 shrink-0" />
              <span className="truncate">Halaman Utama</span>
            </Link>

            {session?.user && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/10">
                <div className="flex items-center gap-2 min-w-0">
                  <Image
                    src={session.user.image || "/img/profile/1.png"}
                    alt={session.user.name || "Admin"}
                    width={28}
                    height={28}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-white/30 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {session.user.name || "Admin Bekasin"}
                    </p>
                    <p className="text-[10px] text-teal-100/75 truncate">
                      Administrator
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

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Floating Rounded Top Bar */}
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
            <div className="inline-flex items-center gap-1.5 px-1 py-1.5 text-xs font-medium text-gray-600">              
              <span>{todayLabel}</span>
            </div>
            <Link
              href="/admin/messages"
              className="p-1.5 text-gray-500 hover:text-teal-700 hover:bg-gray-100 rounded-lg"
              title="Messages"
              aria-label="Messages"
            >
              <FiMail className="w-4 h-4" />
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
