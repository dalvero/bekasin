"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiFilter } from "react-icons/fi";

interface Work {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  tags: string[];
  createdAt: string;
}

export default function WorksPage() {
  const [works, setWorks] = useState<Work[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchWorks = async () => {
      try {
        setError("");
        const response = await fetch("/api/mitra/works");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch works");
        }

        setWorks(data.works || []);
      } catch (error) {
        console.error("Error fetching works:", error);
        setError("Gagal memuat data karya. Silakan coba lagi.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchWorks();
  }, []);

  const handleDeleteWork = async (workId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus karya ini?")) {
      return;
    }

    try {
      const response = await fetch(`/api/mitra/works/${workId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete work");
      }

      setWorks((prevWorks) => prevWorks.filter((work) => work.id !== workId));
    } catch (error) {
      console.error("Error deleting work:", error);
      alert("Terjadi kesalahan saat menghapus karya. Silakan coba lagi.");
    }
  };

  const filteredWorks = works.filter((work) => {
    const matchesSearch =
      searchQuery === "" ||
      work.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      work.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      work.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase())
      );

    const matchesCategory =
      selectedCategory === "" || work.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(works.map((work) => work.category)));

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4 sm:space-y-6 p-4 sm:p-0">
        <div className="h-8 sm:h-12 bg-gray-200 rounded"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-sm p-4 sm:p-6 space-y-4"
            >
              <div className="h-40 sm:h-48 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 sm:py-12 px-4">
        <div className="text-red-600 mb-4 text-sm sm:text-base">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm sm:text-base"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-0">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Kelola Karya
        </h1>
        <Link
          href="/mitra/dashboard/works/new"
          className="inline-flex items-center justify-center px-4 py-2.5 sm:py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors touch-manipulation"
        >
          <FiPlus className="mr-2 -ml-1 h-4 w-4 sm:h-5 sm:w-5" />
          Tambah Karya
        </Link>
      </div>

      <div className="mb-4 sm:mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4 sm:h-5 sm:w-5" />
          <input
            type="text"
            placeholder="Cari karya..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 sm:pl-10 w-full rounded-md bg-white border border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 py-2.5 sm:py-2 px-3 text-sm sm:text-base"
          />
        </div>
        <div className="relative">
          <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4 sm:h-5 sm:w-5" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="pl-9 sm:pl-10 w-full rounded-md bg-white border border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 py-2.5 sm:py-2 px-3 text-sm sm:text-base appearance-none"
          >
            <option value="">Semua Kategori</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredWorks.length === 0 ? (
        <div className="text-center py-8 sm:py-12 px-4">
          <p className="text-gray-500 text-base sm:text-lg">
            {searchQuery || selectedCategory
              ? "Tidak ada karya yang sesuai dengan filter"
              : "Belum ada karya yang dibuat"}
          </p>
          {!searchQuery && !selectedCategory && (
            <Link
              href="/mitra/dashboard/works/new"
              className="mt-4 inline-flex items-center px-4 py-2.5 sm:py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors text-sm sm:text-base touch-manipulation"
            >
              <FiPlus className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              Tambah Karya Pertama
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredWorks.map((work) => (
            <div
              key={work.id}
              className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="relative h-40 sm:h-48">
                <Image
                  src={work.images?.[0] || "/img/default-work.jpg"}
                  alt={work.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </div>
              <div className="p-4 sm:p-6">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {work.title}
                </h3>
                <p className="text-sm text-gray-600 mb-3 sm:mb-4 line-clamp-3">
                  {work.description}
                </p>

                {work.tags && work.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                    {work.tags.slice(0, 3).map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                      >
                        {tag}
                      </span>
                    ))}
                    {work.tags.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{work.tags.length - 3} lainnya
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm text-gray-500">
                    {new Date(work.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <Link
                      href={`/mitra/dashboard/works/${work.id}/edit`}
                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors touch-manipulation"
                      title="Edit karya"
                    >
                      <FiEdit2 className="h-4 w-4 sm:h-5 sm:w-5" />
                    </Link>
                    <button
                      onClick={() => handleDeleteWork(work.id)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors touch-manipulation"
                      title="Hapus karya"
                    >
                      <FiTrash2 className="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
