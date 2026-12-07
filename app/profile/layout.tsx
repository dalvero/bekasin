// app/profile/layout.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { ReactNode, useState } from "react";
import {
  FiSettings,
  FiShoppingCart,
  FiMapPin,
  FiCreditCard,
  FiStar,
  FiHeart,
  FiLogOut,
  FiGrid,
  FiBriefcase,
  FiShield,
  FiLoader,
  FiMenu,
  FiX,
} from "react-icons/fi";
import type { IconType } from "react-icons/lib";

type NavigationItem = {
  name: string;
  href: string;
  icon: IconType;
  isExternal?: boolean;
};

const BASE_NAV_ITEMS: NavigationItem[] = [
  { name: "Ringkasan", href: "/profile", icon: FiGrid },
  { name: "Pengaturan Akun", href: "/profile/setting", icon: FiSettings },
  { name: "Pesanan Saya", href: "/profile/orders", icon: FiShoppingCart },
  { name: "Alamat", href: "/profile/address", icon: FiMapPin },
  {
    name: "Metode Pembayaran",
    href: "/profile/payment-methods",
    icon: FiCreditCard,
  },
  { name: "Ulasan Saya", href: "/profile/reviews", icon: FiStar },
  { name: "Wishlist", href: "/profile/wishlist", icon: FiHeart },
];

const ROLE_DASHBOARD_ITEM: Record<string, NavigationItem> = {
  ADMIN: {
    name: "Dashboard Admin",
    href: "/admin",
    icon: FiShield,
    isExternal: true,
  },
  SELLER: {
    name: "Dashboard Toko",
    href: "/mystore",
    icon: FiBriefcase,
    isExternal: true,
  },
  PARTNER: {
    name: "Dashboard Mitra",
    href: "/mitra/dashboard",
    icon: FiBriefcase,
    isExternal: true,
  },
};

export default function ProfileLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/login?callbackUrl=/profile");
    },
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-[70vh] bg-gray-50">
        <FiLoader className="animate-spin text-2xl text-teal-600" />
        <span className="ml-2.5 text-sm text-gray-600">Memuat profil...</span>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="p-6 text-center text-sm text-gray-600">
        Silakan login untuk mengakses profil Anda.
      </div>
    );
  }

  const user = session.user;
  const userAvatar = user.image || "/img/profile/1.png";
  const userName = user.name || user.email?.split("@")[0] || "Pengguna";
  const userEmail = user.email || "Email tidak tersedia";

  const roleDashboard = user.role ? ROLE_DASHBOARD_ITEM[user.role] : undefined;
  const navigationItems = roleDashboard
    ? [...BASE_NAV_ITEMS, roleDashboard]
    : BASE_NAV_ITEMS;

  const renderNavLinks = (onItemClick?: () => void) => (
    <nav className="space-y-1">
      {navigationItems.map((item) => {
        const isActive = item.isExternal
          ? pathname?.startsWith(item.href)
          : pathname === item.href ||
            (item.href !== "/profile" && pathname?.startsWith(item.href));

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={`group flex items-center px-3 py-2 text-xs sm:text-[13px] font-medium rounded-lg transition-colors ${
              isActive
                ? "bg-teal-600 text-white shadow-xs"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
          >
            <item.icon
              className={`mr-2.5 flex-shrink-0 h-4 w-4 ${
                isActive
                  ? "text-white"
                  : "text-gray-400 group-hover:text-gray-600"
              }`}
              aria-hidden="true"
            />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50/40 via-gray-50 to-sky-50/40 w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 md:py-5">
        {/* Mobile Header */}
        <div className="lg:hidden mb-3">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="relative h-10 w-10 flex-shrink-0">
                  <Image
                    src={userAvatar}
                    alt="User Avatar"
                    fill
                    sizes="40px"
                    className="rounded-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/img/profile/1.png";
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-gray-800 truncate">
                    {userName}
                  </h2>
                  <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu profil"
                className="cursor-pointer p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                {isMobileMenuOpen ? (
                  <FiX className="h-5 w-5" />
                ) : (
                  <FiMenu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mb-3">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3">
              {renderNavLinks(() => setIsMobileMenuOpen(false))}
              <div className="pt-2.5 border-t border-gray-100 mt-2.5">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer w-full flex items-center px-3 py-2 text-xs sm:text-[13px] font-medium rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <FiLogOut
                    className="mr-2.5 flex-shrink-0 h-4 w-4"
                    aria-hidden="true"
                  />
                  Keluar
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-12 lg:gap-4 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-20 bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex flex-col items-center space-y-2 pb-3 border-b border-gray-100">
                <div className="relative h-16 w-16">
                  <Image
                    src={userAvatar}
                    alt="User Avatar"
                    fill
                    sizes="64px"
                    className="rounded-full object-cover border border-gray-200"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/img/profile/1.png";
                    }}
                  />
                </div>
                <div className="text-center w-full">
                  <h2 className="text-sm font-semibold text-gray-800 truncate">
                    {userName}
                  </h2>
                  <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                </div>
              </div>

              {renderNavLinks()}

              <div className="pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer w-full flex items-center px-3 py-2 text-xs sm:text-[13px] font-medium rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <FiLogOut
                    className="mr-2.5 flex-shrink-0 h-4 w-4"
                    aria-hidden="true"
                  />
                  Keluar
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9 bg-white p-4 sm:p-5 rounded-xl border border-gray-100 shadow-sm min-h-[60vh]">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
