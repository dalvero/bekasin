"use client";

import KecamatanForm, { KecamatanFormData } from "../components/KecamatanForm";
import { useEffect, useState } from "react";
import { useRouter, useParams, notFound } from "next/navigation";
import { KecamatanDetail } from "@prisma/client";
import toast from "react-hot-toast";
import Link from "next/link";
import { FiChevronLeft, FiLoader, FiAlertTriangle } from "react-icons/fi";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

export default function EditKecamatanPage() {
  const router = useRouter();
  const invalidatePrefix = useProfileCacheStore((s) => s.invalidatePrefix);
  const params = useParams();
  const id =
    params?.id && typeof params.id === "string" ? params.id : undefined;

  const [kecamatan, setKecamatan] = useState<KecamatanDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("ID Kecamatan tidak valid.");
      setIsLoading(false);
      return;
    }

    const fetchKecamatanDetail = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/admin/kecamatan-details/${id}`);
        if (!response.ok) {
          if (response.status === 404) {
            setIsNotFound(true);
            return;
          }
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.error ||
              `Gagal mengambil detail kecamatan (Status: ${response.status})`
          );
        }
        const data: KecamatanDetail = await response.json();
        setKecamatan(data);
      } catch (err) {
        console.error(`Error fetching kecamatan detail ${id}:`, err);
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchKecamatanDetail();
  }, [id]);

  const handleUpdateKecamatan = async (
    formData: Partial<KecamatanFormData>
  ) => {
    if (!id) return;
    try {
      const response = await fetch(`/api/admin/kecamatan-details/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
            `Gagal mengupdate detail kecamatan (Status: ${response.status})`
        );
      }

      toast.success("Detail kecamatan berhasil diperbarui!");
      invalidatePrefix("admin:kecamatan");
      router.push("/admin/kecamatan");
      router.refresh();
    } catch (error) {
      console.error("Error updating kecamatan detail:", error);
      toast.error(
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    }
  };

  if (isNotFound) {
    notFound();
  }

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 flex flex-col sm:flex-row justify-center items-center min-h-[calc(100vh-200px)]">
        <FiLoader className="animate-spin text-sky-600 w-8 h-8 sm:w-10 sm:h-10" />
        <span className="mt-2 sm:mt-0 sm:ml-3 text-gray-700 text-sm sm:text-base text-center">
          Memuat data untuk diedit...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 text-center text-red-600 bg-red-50 rounded-md min-h-[calc(100vh-200px)] flex flex-col justify-center items-center mx-2 sm:mx-0">
        <FiAlertTriangle className="w-10 h-10 sm:w-12 sm:h-12 mb-4" />
        <p className="font-semibold text-sm sm:text-base">
          Gagal memuat data kecamatan:
        </p>
        <p className="text-xs sm:text-sm mb-4 px-2">{error}</p>
        <Link
          href="/admin/kecamatan"
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm sm:text-base"
        >
          Kembali ke Daftar
        </Link>
      </div>
    );
  }
  if (!kecamatan) {
    return notFound();
  }

  return (
    <div className="p-4 sm:p-6 max-w-full overflow-x-hidden">
      <div className="mb-4 sm:mb-6">
        <Link
          href="/admin/kecamatan"
          className="flex items-center text-sm text-sky-600 hover:text-sky-700 hover:underline mb-2 sm:mb-0"
        >
          <FiChevronLeft className="mr-1 w-4 h-4 flex-shrink-0" />
          <span className="truncate">Kembali ke Daftar Kecamatan</span>
        </Link>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 mt-2 leading-tight">
          Edit Detail Kecamatan:
          <span className="block sm:inline sm:ml-1 text-sky-600 break-words">
            {kecamatan.nama}
          </span>
        </h1>
      </div>
      <div className="w-full">
        <KecamatanForm
          onSubmit={handleUpdateKecamatan}
          initialData={kecamatan}
          isEditMode={true}
        />
      </div>
    </div>
  );
}
