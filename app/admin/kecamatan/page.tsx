// app/admin/kecamatan/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiPlusCircle,
  FiMapPin,
  FiLoader,
  FiAlertTriangle,
} from "react-icons/fi";
import { KecamatanDetail } from "@prisma/client";
import KecamatanTable from "./components/KecamatanTable";
import ConfirmDeleteDialog from "../components/ConfirmDeleteDialog";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

export default function AdminKecamatanPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedKecamatan = getCache<KecamatanDetail[]>(userId, "admin:kecamatan");

  const [kecamatanList, setKecamatanList] = useState<KecamatanDetail[]>(
    cachedKecamatan ?? []
  );
  const [isLoading, setIsLoading] = useState(!cachedKecamatan);
  const [error, setError] = useState<string | null>(null);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [kecamatanToDelete, setKecamatanToDelete] =
    useState<KecamatanDetail | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchKecamatanDetails = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/kecamatan-details");
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.error || `Gagal mengambil data (Status: ${response.status})`
        );
      }
      const data: KecamatanDetail[] = await response.json();
      setKecamatanList(data);
      setCache<KecamatanDetail[]>(userId, "admin:kecamatan", data);
    } catch (err) {
      console.error("Error fetching kecamatan list:", err);
      if (!silent) {
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan tidak diketahui."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    const existing = getCache<KecamatanDetail[]>(userId, "admin:kecamatan");
    if (existing) {
      setKecamatanList(existing);
      setIsLoading(false);
    }
    fetchKecamatanDetails(Boolean(existing));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleOpenDeleteDialog = (kecamatan: KecamatanDetail) => {
    setKecamatanToDelete(kecamatan);
    setShowDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setKecamatanToDelete(null);
    setShowDeleteDialog(false);
  };

  const handleDeleteConfirm = async () => {
    if (!kecamatanToDelete) return;
    setIsDeleting(true);
    try {
      const response = await fetch(
        `/api/admin/kecamatan-details/${kecamatanToDelete.id}`,
        {
          method: "DELETE",
        }
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.error ||
            `Gagal menghapus kecamatan (Status: ${response.status})`
        );
      }
      toast.success(`Kecamatan "${kecamatanToDelete.nama}" berhasil dihapus.`);
      fetchKecamatanDetails(); // Fetch ulang untuk data terbaru
      handleCloseDeleteDialog();
    } catch (err) {
      console.error("Error deleting kecamatan:", err);
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus kecamatan."
      );
      handleCloseDeleteDialog();
    } finally {
      setIsDeleting(false);
    }
  };

  const handleViewKecamatan = (namaKecamatanEncoded: string) => {
    router.push(`/kecamatan/${namaKecamatanEncoded}`);
  };

  const handleEditKecamatan = (id: string) => {
    router.push(`/admin/kecamatan/${id}`);
  };

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 text-center">
        <FiLoader className="animate-spin mx-auto text-2xl text-teal-600" />
        <p className="mt-2 text-sm text-gray-600">Memuat data kecamatan...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 text-center text-red-600 bg-red-50 rounded-2xl border border-red-100">
        <FiAlertTriangle className="inline mr-2" />
        <span>{error}</span>
        <div className="mt-3">
          <button
            type="button"
            onClick={() => fetchKecamatanDetails(false)}
            className="cursor-pointer px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">
            Kelola Detail Kecamatan
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Atur data dan informasi wilayah kecamatan di peta
          </p>
        </div>
        <Link
          href="/admin/kecamatan/new"
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium text-white bg-teal-600 hover:bg-teal-700"
        >
          <FiPlusCircle className="-ml-1 mr-2 h-4 w-4 shrink-0" />
          <span>Tambah Detail Kecamatan</span>
        </Link>
      </div>

      {kecamatanList.length === 0 ? (
        <div className="text-center py-8 sm:py-12 bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <FiMapPin className="mx-auto text-4xl sm:text-5xl text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm sm:text-base px-4">
            Belum ada data detail kecamatan.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="overflow-x-auto">
            <KecamatanTable
              kecamatans={kecamatanList}
              onView={handleViewKecamatan}
              onEdit={handleEditKecamatan}
              onDelete={handleOpenDeleteDialog}
            />
          </div>
        </div>
      )}

      {showDeleteDialog && kecamatanToDelete && (
        <ConfirmDeleteDialog
          isOpen={showDeleteDialog}
          title="Konfirmasi Hapus Kecamatan"
          itemType="data kecamatan"
          itemName={kecamatanToDelete.nama}
          onClose={handleCloseDeleteDialog}
          onConfirm={handleDeleteConfirm}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
