"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiFolder,
  FiEye,
  FiClock,
  FiPlus,
  FiArrowRight,
  FiPackage,
  FiTool,
} from "react-icons/fi";

interface Work {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  tags: string[];
  createdAt: string;
}

interface DashboardData {
  totalWorks: number;
  recentWorks: Work[];
  views: number;
}

export default function MitraDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("/api/mitra/dashboard/stats");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch dashboard data");
        }

        setData(data);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-4">
                <div className="h-48 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center text-gray-600 py-8">
        Terjadi kesalahan saat memuat data
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Karya</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1">
                {data.totalWorks}
              </h3>
            </div>
            <div className="p-2 sm:p-3 bg-teal-50 rounded-full">
              <FiFolder className="h-5 w-5 sm:h-6 sm:w-6 text-teal-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Views</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1">
                {data.views}
              </h3>
            </div>
            <div className="p-2 sm:p-3 bg-blue-50 rounded-full">
              <FiEye className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Karya Terbaru</p>
              <h3 className="text-base sm:text-xl font-semibold text-gray-900 mt-1">
                {new Date(
                  data.recentWorks[0]?.createdAt || Date.now()
                ).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </h3>
            </div>
            <div className="p-2 sm:p-3 bg-green-50 rounded-full">
              <FiClock className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
              Karya Terbaru
            </h2>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
              <div className="flex gap-2 sm:hidden">
                <Link
                  href="/mitra/dashboard/materials"
                  className="flex items-center justify-center px-3 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm flex-1"
                >
                  <FiPackage className="h-4 w-4" />
                </Link>
                <Link
                  href="/mitra/dashboard/services"
                  className="flex items-center justify-center px-3 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm flex-1"
                >
                  <FiTool className="h-4 w-4" />
                </Link>
                <Link
                  href="/mitra/dashboard/works/new"
                  className="flex items-center justify-center px-3 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm flex-1"
                >
                  <FiPlus className="h-4 w-4" />
                </Link>
              </div>

              <div className="hidden sm:flex items-center gap-4">
                <Link
                  href="/mitra/dashboard/materials"
                  className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm"
                >
                  <FiPackage className="mr-2 h-4 w-4" />
                  Kelola Material
                </Link>
                <Link
                  href="/mitra/dashboard/services"
                  className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm"
                >
                  <FiTool className="mr-2 h-4 w-4" />
                  Kelola Jasa
                </Link>
                <Link
                  href="/mitra/dashboard/works/new"
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700"
                >
                  <FiPlus className="mr-2 -ml-1 h-5 w-5" />
                  Tambah Karya
                </Link>
              </div>

              <Link
                href="/mitra/dashboard/works"
                className="inline-flex items-center justify-center sm:justify-start text-sm font-medium text-teal-600 hover:text-teal-700 py-2 sm:py-0"
              >
                Lihat Semua
                <FiArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {data.recentWorks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {data.recentWorks.map((work) => (
                <div
                  key={work.id}
                  className="bg-white border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="relative h-48">
                    <Image
                      src={work.images[0] || "/img/default-work.jpg"}
                      alt={work.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
                      {work.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {work.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {work.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                        >
                          {tag}
                        </span>
                      ))}
                      {work.tags.length > 3 && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                          +{work.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FiFolder className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-sm font-medium text-gray-900 mb-2">
                Belum ada karya
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Mulai tambahkan karya pertama Anda
              </p>
              <Link
                href="/mitra/dashboard/works/new"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700"
              >
                <FiPlus className="mr-2 h-4 w-4" />
                Tambah Karya
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
