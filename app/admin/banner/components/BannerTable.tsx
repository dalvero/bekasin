"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiEdit2,
  FiTrash2,
  FiToggleLeft,
  FiToggleRight,
  FiExternalLink,
  FiImage,
  FiType,
  FiLink as FiLinkIcon,
  FiMoreVertical,
} from "react-icons/fi";
import { BannerAdminData } from "../page";
import ConfirmDeleteDialog from "../../components/ConfirmDeleteDialog";
import { toast } from "react-hot-toast";

interface BannerTableProps {
  banners: BannerAdminData[];
  onDeleteSuccess: (bannerId: string) => void;
  onToggleStatusSuccess: (bannerId: string, isActive: boolean) => void;
}

export default function BannerTable({
  banners,
  onDeleteSuccess,
  onToggleStatusSuccess,
}: BannerTableProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState<BannerAdminData | null>(
    null
  );
  const [openActionMenus, setOpenActionMenus] = useState<{
    [key: string]: boolean;
  }>({});

  const openDeleteDialog = (banner: BannerAdminData) => {
    setBannerToDelete(banner);
    setShowDeleteDialog(true);
    setOpenActionMenus({});
  };

  const closeDeleteDialog = () => {
    setBannerToDelete(null);
    setShowDeleteDialog(false);
  };

  const toggleActionMenu = (bannerId: string) => {
    setOpenActionMenus((prev) => ({
      ...prev,
      [bannerId]: !prev[bannerId],
    }));
  };

  const confirmDelete = async () => {
    if (!bannerToDelete) return;
    try {
      const response = await fetch(`/api/admin/banner/${bannerToDelete.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal menghapus banner.");
      }
      onDeleteSuccess(bannerToDelete.id);
      toast.success("Banner berhasil dihapus.");
    } catch (error) {
      console.error("Error deleting banner:", error);
      toast.error(
        error instanceof Error ? error.message : "Gagal menghapus banner."
      );
    } finally {
      closeDeleteDialog();
    }
  };

  const toggleIsActive = async (banner: BannerAdminData) => {
    const nextStatus = !banner.isActive;
    onToggleStatusSuccess(banner.id, nextStatus);
    try {
      const response = await fetch(`/api/admin/banner/${banner.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextStatus }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal mengubah status banner.");
      }
      toast.success(
        `Banner "${banner.title || "Tanpa Judul"}" ${nextStatus ? "diaktifkan" : "dinonaktifkan"}.`
      );
    } catch (error) {
      // Revert jika gagal
      onToggleStatusSuccess(banner.id, banner.isActive);
      toast.error(
        error instanceof Error ? error.message : "Gagal mengubah status banner."
      );
    }
  };

  return (
    <>
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  <FiImage className="inline mr-1" /> Gambar
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  <FiType className="inline mr-1" /> Judul
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  <FiLinkIcon className="inline mr-1" /> Link URL
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Dibuat Pada
                </th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {banners.map((banner) => (
                <tr
                  key={banner.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="relative w-20 h-12 sm:w-24 sm:h-14 rounded overflow-hidden bg-gray-100">
                      <Image
                        src={banner.imageUrl}
                        alt={banner.title || "Banner Image"}
                        fill
                        sizes="112px"
                        className="object-contain"
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div
                      className="text-sm font-medium text-gray-900 truncate max-w-xs"
                      title={banner.title || ""}
                    >
                      {banner.title || "-"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {banner.linkUrl &&
                    (banner.linkUrl.startsWith("/") ||
                      /^https?:\/\//i.test(banner.linkUrl)) ? (
                      <a
                        href={banner.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-sky-600 hover:text-sky-800 hover:underline truncate max-w-xs inline-flex items-center"
                        title={banner.linkUrl}
                      >
                        {banner.linkUrl.length > 40
                          ? `${banner.linkUrl.substring(0, 37)}...`
                          : banner.linkUrl}
                        <FiExternalLink className="ml-1 w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-sm text-gray-400">
                        {banner.linkUrl || "-"}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => toggleIsActive(banner)}
                      title={banner.isActive ? "Nonaktifkan" : "Aktifkan"}
                      className={`p-1.5 rounded-full transition-colors ${
                        banner.isActive
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-red-100 text-red-700 hover:bg-red-200"
                      }`}
                    >
                      {banner.isActive ? (
                        <FiToggleRight size={20} />
                      ) : (
                        <FiToggleLeft size={20} />
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(banner.createdAt).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/banner/${banner.id}`}
                        className="cursor-pointer inline-flex items-center justify-center text-teal-600 hover:text-teal-800 p-1.5 rounded-lg hover:bg-teal-50"
                        title="Edit"
                      >
                        <FiEdit2 size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openDeleteDialog(banner)}
                        className="cursor-pointer inline-flex items-center justify-center text-red-600 hover:text-red-800 p-1.5 rounded-lg hover:bg-red-50"
                        title="Hapus"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="border-b border-gray-200 last:border-b-0 p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                    <Image
                      src={banner.imageUrl}
                      alt={banner.title || "Banner Image"}
                      fill
                      sizes="64px"
                      className="object-contain"
                    />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate mb-1">
                        {banner.title || "Tanpa Judul"}
                      </h3>
                      {banner.linkUrl &&
                      (banner.linkUrl.startsWith("/") ||
                        /^https?:\/\//i.test(banner.linkUrl)) ? (
                        <a
                          href={banner.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-sky-600 hover:text-sky-800 hover:underline block truncate mb-2"
                          title={banner.linkUrl}
                        >
                          {banner.linkUrl.length > 35
                            ? `${banner.linkUrl.substring(0, 32)}...`
                            : banner.linkUrl}
                          <FiExternalLink className="inline ml-1 w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400 block mb-2">
                          {banner.linkUrl || "Tidak ada URL"}
                        </span>
                      )}

                      <div className="flex items-center space-x-3 text-xs text-gray-500">
                        <div className="flex items-center">
                          <button
                            onClick={() => toggleIsActive(banner)}
                            title={banner.isActive ? "Nonaktifkan" : "Aktifkan"}
                            className={`p-1 rounded-full transition-colors mr-1 ${
                              banner.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {banner.isActive ? (
                              <FiToggleRight size={14} />
                            ) : (
                              <FiToggleLeft size={14} />
                            )}
                          </button>
                          <span
                            className={
                              banner.isActive
                                ? "text-green-700"
                                : "text-red-700"
                            }
                          >
                            {banner.isActive ? "Aktif" : "Nonaktif"}
                          </span>
                        </div>
                        <span>
                          {new Date(banner.createdAt).toLocaleDateString(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Action Menu */}
                    <div className="relative ml-2">
                      <button
                        onClick={() => toggleActionMenu(banner.id)}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                        title="Menu Aksi"
                      >
                        <FiMoreVertical size={16} className="text-gray-500" />
                      </button>

                      {openActionMenus[banner.id] && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                          <div className="py-1">
                            <Link
                              href={`/admin/banner/${banner.id}`}
                              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                              onClick={() => setOpenActionMenus({})}
                            >
                              <FiEdit2 className="mr-2 w-4 h-4" />
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => openDeleteDialog(banner)}
                              className="cursor-pointer flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <FiTrash2 className="mr-2 w-4 h-4" />
                              Hapus
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {bannerToDelete && (
        <ConfirmDeleteDialog
          isOpen={showDeleteDialog}
          onClose={closeDeleteDialog}
          onConfirm={confirmDelete}
          title="Konfirmasi Hapus Banner"
          itemType="banner"
          itemName={
            bannerToDelete.title ||
            `Banner ID: ${bannerToDelete.id.substring(0, 8)}...`
          }
        />
      )}
    </>
  );
}
