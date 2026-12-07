"use client";

import { useRouter } from "next/navigation";
import KecamatanForm from "../components/KecamatanForm";
import { KecamatanDetail } from "@prisma/client";
import toast from "react-hot-toast";
import Link from "next/link";
import { FiChevronLeft } from "react-icons/fi";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

export default function NewKecamatanPage() {
  const router = useRouter();
  const invalidatePrefix = useProfileCacheStore((s) => s.invalidatePrefix);

  const handleCreateKecamatan = async (
    formData: Omit<KecamatanDetail, "id" | "createdAt" | "updatedAt">
  ) => {
    try {
      const response = await fetch("/api/admin/kecamatan-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
            `Gagal membuat detail kecamatan (Status: ${response.status})`
        );
      }

      toast.success("Detail kecamatan berhasil ditambahkan!");
      invalidatePrefix("admin:kecamatan");
      router.push("/admin/kecamatan");
      router.refresh();
    } catch (error) {
      console.error("Error creating kecamatan detail:", error);
      toast.error(
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/admin/kecamatan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 mb-2"
        >
          <FiChevronLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Kecamatan</span>
        </Link>
        <h1 className="text-lg font-semibold text-gray-800">
          Tambah Detail Kecamatan Baru
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Lengkapi data wilayah, statistik, dan kontak kantor kecamatan
        </p>
      </div>
      <KecamatanForm
        onSubmit={async (data) => {
          if (data.nama) {
            await handleCreateKecamatan(
              data as unknown as Omit<
                KecamatanDetail,
                "id" | "createdAt" | "updatedAt"
              >
            );
          }
        }}
      />
    </div>
  );
}
