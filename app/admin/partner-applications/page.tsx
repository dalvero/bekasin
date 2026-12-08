"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  FiLoader,
  FiMapPin,
  FiRefreshCw,
  FiInbox,
  FiAlertTriangle,
  FiEye,
  FiTrash2,
} from "react-icons/fi";
import { useSession } from "next-auth/react";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";
import ConfirmDeleteDialog from "../components/ConfirmDeleteDialog";
import PartnerDetailModal, {
  PartnerItem as Partner,
} from "./components/PartnerDetailModal";

export default function PartnerApplicationsPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const invalidatePrefix = useProfileCacheStore((s) => s.invalidatePrefix);
  const cachedPartners = getCache<Partner[]>(userId, "admin:partners");

  const [partners, setPartners] = useState<Partner[]>(cachedPartners ?? []);
  const [isLoading, setIsLoading] = useState(!cachedPartners);
  const [error, setError] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [partnerToDelete, setPartnerToDelete] = useState<Partner | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchPartners = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/admin/partner-applications");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Gagal memuat data mitra.");
        }

        const next: Partner[] = data.partners || [];
        setPartners(next);
        setCache<Partner[]>(userId, "admin:partners", next);
      } catch (err) {
        if (!silent) {
          const message =
            err instanceof Error ? err.message : "Gagal memuat data mitra.";
          setError(message);
          toast.error(message);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [userId, setCache]
  );

  useEffect(() => {
    if (!userId) return;
    const existing = getCache<Partner[]>(userId, "admin:partners");
    if (existing) {
      setPartners(existing);
      setIsLoading(false);
    }
    fetchPartners(Boolean(existing));
  }, [userId, getCache, fetchPartners]);

  const handleReview = async (
    partnerId: string,
    status: "APPROVED" | "REJECTED"
  ) => {
    setIsProcessing(true);

    try {
      const response = await fetch(
        `/api/admin/partner-applications/${partnerId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, adminNotes }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal memperbarui status mitra.");
      }

      toast.success(
        status === "APPROVED"
          ? "Aplikasi mitra disetujui"
          : "Aplikasi mitra ditolak"
      );

      setPartners((prev) => {
        const next =
          status === "REJECTED"
            ? prev.filter((p) => p.id !== partnerId)
            : prev.map((p) =>
                p.id === partnerId ? { ...p, status, adminNotes } : p
              );
        setCache<Partner[]>(userId, "admin:partners", next);
        return next;
      });
      invalidatePrefix("admin:stats");
      setSelectedPartner(null);
      setAdminNotes("");
    } catch (err) {
      console.error("Error updating partner:", err);
      toast.error("Gagal memperbarui status mitra");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleViewDetails = (partner: Partner) => {
    setSelectedPartner(partner);
    setAdminNotes(partner.adminNotes || "");
  };

  const handleDelete = async (partnerId: string) => {
    const target = partners.find((p) => p.id === partnerId) || null;
    setPartnerToDelete(target);
  };

  const confirmDeletePartner = async () => {
    if (!partnerToDelete) return;
    setIsProcessing(true);
    try {
      const response = await fetch(
        `/api/admin/partner-applications/${partnerToDelete.id}`,
        { method: "DELETE" }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal menghapus data mitra.");
      }

      toast.success("Data mitra berhasil dihapus");
      setPartners((prev) => {
        const next = prev.filter((p) => p.id !== partnerToDelete.id);
        setCache<Partner[]>(userId, "admin:partners", next);
        return next;
      });
      invalidatePrefix("admin:stats");
      setPartnerToDelete(null);
    } catch (err) {
      console.error("Error deleting partner:", err);
      toast.error("Gagal menghapus data mitra");
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStatusBadge = (status: Partner["status"]) => {
    const style =
      status === "PENDING"
        ? "bg-yellow-100 text-yellow-800"
        : status === "APPROVED"
          ? "bg-green-100 text-green-800"
          : "bg-red-100 text-red-800";
    const label =
      status === "PENDING"
        ? "Menunggu Review"
        : status === "APPROVED"
          ? "Disetujui"
          : "Ditolak";

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}
      >
        {label}
      </span>
    );
  };

  if (isLoading && partners.length === 0) {
    return (
      <div className="p-4 sm:p-6 text-center">
        <FiLoader className="animate-spin mx-auto text-2xl text-teal-600" />
        <p className="mt-2 text-sm text-gray-600">Memuat daftar pengajuan...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 text-center text-red-600 bg-red-50 rounded-2xl border border-red-100">
        <FiAlertTriangle className="inline mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">
            Aplikasi Mitra
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola pengajuan mitra kreatif yang masuk
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchPartners(false)}
          disabled={isLoading}
          className="cursor-pointer self-start sm:self-auto p-2 rounded-md hover:bg-gray-200 text-gray-600 disabled:opacity-50 transition-colors"
          title="Refresh data"
        >
          <FiRefreshCw
            className={`h-5 w-5 ${isLoading ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {partners.length === 0 && !isLoading ? (
        <div className="text-center py-8 sm:py-12 bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <FiInbox className="mx-auto text-4xl sm:text-5xl text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm sm:text-base px-4">
            Tidak ada pengajuan mitra yang menunggu persetujuan saat ini.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
          {/* Daftar Mobile */}
          <div className="block sm:hidden divide-y divide-gray-200">
            {partners.map((partner) => (
              <div key={partner.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {partner.businessName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {partner.user.name} ({partner.user.email})
                    </p>
                  </div>
                  {renderStatusBadge(partner.status)}
                </div>

                <div>
                  <p className="text-xs text-gray-500">Tanggal Pengajuan</p>
                  <p className="text-sm text-gray-900">
                    {new Date(partner.createdAt).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleViewDetails(partner)}
                    className="cursor-pointer flex-1 flex items-center justify-center px-3 py-2 bg-teal-50 text-teal-700 rounded-md hover:bg-teal-100 text-sm font-medium"
                  >
                    <FiEye className="h-4 w-4 mr-2" />
                    Detail
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(partner.id)}
                    className="cursor-pointer flex-1 flex items-center justify-center px-3 py-2 bg-red-50 text-red-700 rounded-md hover:bg-red-100 text-sm font-medium"
                  >
                    <FiTrash2 className="h-4 w-4 mr-2" />
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Tabel Desktop */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nama Usaha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pemohon
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {partners.map((partner) => (
                  <tr key={partner.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {partner.businessName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <p className="text-gray-900">{partner.user.name}</p>
                      <p className="text-xs text-gray-500">
                        {partner.user.email}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {renderStatusBadge(partner.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(partner.createdAt).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(partner)}
                          className="cursor-pointer text-teal-600 hover:text-teal-900 p-1 rounded hover:bg-teal-50"
                          title="Lihat Detail"
                        >
                          <FiEye className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(partner.id)}
                          className="cursor-pointer text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                          title="Hapus Data"
                        >
                          <FiTrash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Detail */}
      {selectedPartner && (
        <PartnerDetailModal
          partner={selectedPartner}
          adminNotes={adminNotes}
          onAdminNotesChange={setAdminNotes}
          isProcessing={isProcessing}
          onReview={handleReview}
          onClose={() => setSelectedPartner(null)}
          statusBadge={renderStatusBadge(selectedPartner.status)}
        />
      )}

      <ConfirmDeleteDialog
        isOpen={Boolean(partnerToDelete)}
        onClose={() => setPartnerToDelete(null)}
        onConfirm={confirmDeletePartner}
        title="Konfirmasi Hapus Mitra"
        itemType="data mitra"
        itemName={partnerToDelete?.businessName}
        isDeleting={isProcessing}
      />
    </div>
  );
}
