"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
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
} from "react-icons/fi";

interface Partner {
  id: string;
  businessName: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export default function MitraDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { data: session, status } = useSession();
  const [partner, setPartner] = useState<Partner | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    const fetchPartnerData = async () => {
      try {
        const response = await fetch("/api/mitra/dashboard");
        const data = await response.json();

        if (!response.ok) {
          if (response.status === 404) {
            router.push("/mitra/register");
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
  }, [status, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!partner) {
    return null;
  }

  const navigation = [
    {
      name: "Dashboard",
      href: "/mitra/dashboard",
      icon: FiHome,
    },
    {
      name: "Karya",
      href: "/mitra/dashboard/works",
      icon: FiFolder,
    },
    {
      name: "Profil",
      href: "/mitra/dashboard/profile",
      icon: FiUser,
    },
    {
      name: "Materials",
      href: "/mitra/dashboard/materials",
      icon: FiBox,
    },
    {
      name: "Services",
      href: "/mitra/dashboard/services",
      icon: FiBriefcase,
    },
    {
      name: "Pengaturan",
      href: "/mitra/dashboard/settings",
      icon: FiSettings,
    },
  ];

  return (
    <div className="flex min-h-screen w-full sm:mt-15 mt-10 bg-teal-100">
      <div className="lg:hidden fixed  top-20 left-4 z-28">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-md bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none shadow-md"
        >
          <FiMenu className="h-6 w-6" />
        </button>
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-29  bg-black/40 bg-opacity-75 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      <aside
        className={`fixed inset-y-0 left-0 border-t z-30 w-64 bg-white shadow-lg transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:static lg:inset-0 transition-transform duration-300 ease-in-out lg:rounded-r-lg lg:shadow-r-lg`}
      >
        <div className="flex flex-col h-full">
          <div className="lg:hidden flex justify-end p-4">
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
            >
              <FiX className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6 border-b">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 truncate">
              {partner.businessName}
            </h2>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${
                partner.status === "APPROVED"
                  ? "bg-green-100 text-green-800"
                  : partner.status === "PENDING"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
              }`}
            >
              {partner.status === "APPROVED"
                ? "Terverifikasi"
                : partner.status === "PENDING"
                  ? "Menunggu Verifikasi"
                  : "Ditolak"}
            </span>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive =
                typeof window !== "undefined" &&
                window.location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? "bg-teal-50 text-teal-700"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <item.icon
                    className={`mr-3 h-5 w-5 flex-shrink-0 ${
                      isActive ? "text-teal-500" : "text-gray-400"
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t">
            <button
              onClick={() => router.push("/api/auth/signout")}
              className="flex items-center w-full px-4 py-3 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <FiLogOut className="mr-3 h-5 w-5 text-gray-400 flex-shrink-0" />
              <span className="truncate">Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 lg:ml-0">
        <main className="py-4 sm:py-6 lg:py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="sm:mt-12 mt-18 lg:mt-0">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
