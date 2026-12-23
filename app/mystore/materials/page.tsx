// app/mystore/materials/page.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiLoader,
  FiPackage, // Ikon untuk material
  FiSave, // Ikon untuk simpan
} from "react-icons/fi";
import { showToast } from "@/app/components/CustomToast";
import ConfirmDeleteDialog from "@/app/admin/components/ConfirmDeleteDialog";

// Interface untuk MaterialNeed (bisa sama dengan yang di Partner atau disesuaikan)
interface StoreOfferItem {
  // Ganti nama interface agar sesuai
  id: string;
  name: string;
  description: string;
  quantity?: string | null;
  unit?: string | null;
  imageUrls?: string[] | null; // Jika ada field ini di StoreOffer
  // Tambahkan field lain dari StoreOffer jika ada
}

const initialFormData = {
  name: "",
  description: "",
  quantity: "",
  unit: "",
};

export default function MyStoreMaterialsPage() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession({
    required: true, // Membutuhkan login
    onUnauthenticated() {
      router.replace("/login?callbackUrl=/mystore/materials");
    },
  });

  const [materials, setMaterials] = useState<StoreOfferItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<StoreOfferItem | null>(
    null
  );
  const [formData, setFormData] = useState(initialFormData);
  const [deleteTarget, setDeleteTarget] = useState<StoreOfferItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchMaterials = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/mystore/materials"); // Endpoint baru
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal memuat data material toko");
      }
      setMaterials(data.materials || []);
    } catch (error) {
      console.error("Error fetching store materials:", error);
      showToast(
        error instanceof Error ? error.message : "Gagal memuat material toko"
      , "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchMaterials();
    }
  }, [sessionStatus]);

  const handleOpenModal = (material: StoreOfferItem | null = null) => {
    if (material) {
      setEditingMaterial(material);
      setFormData({
        name: material.name,
        description: material.description,
        quantity: material.quantity || "",
        unit: material.unit || "",
      });
    } else {
      setEditingMaterial(null);
      setFormData(initialFormData);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMaterial(null);
    setFormData(initialFormData);
    setIsSubmittingModal(false);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingModal) return;
    setIsSubmittingModal(true);

    const apiEndpoint = "/api/mystore/materials"; // Endpoint baru
    const method = editingMaterial ? "PUT" : "POST";
    const payload = editingMaterial
      ? { ...formData, id: editingMaterial.id }
      : formData;

    try {
      const response = await fetch(apiEndpoint, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal menyimpan material");
      }

      showToast(
        editingMaterial
          ? "Material berhasil diperbarui"
          : "Material berhasil ditambahkan"
      , "success");
      handleCloseModal();
      fetchMaterials(); // Muat ulang data
    } catch (error) {
      console.error("Error saving store material:", error);
      showToast(
        error instanceof Error ? error.message : "Gagal menyimpan material",
        "error"
      );
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleDelete = (materialId: string) => {
    const found = materials.find((m) => m.id === materialId) || null;
    setDeleteTarget(found);
  };

  const confirmDeleteMaterial = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/mystore/materials/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Gagal menghapus material");
      }

      showToast("Material berhasil dihapus", "success");
      setDeleteTarget(null);
      fetchMaterials();
    } catch (error) {
      console.error("Error deleting store material:", error);
      showToast(
        error instanceof Error ? error.message : "Gagal menghapus material",
        "error"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  if (
    sessionStatus === "loading" ||
    (sessionStatus === "authenticated" && isLoading)
  ) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="text-center">
          <FiLoader className="w-10 h-10 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">
            Memuat data material toko...
          </p>
        </div>
      </div>
    );
  }
  // Cek role setelah session siap
  if (sessionStatus === "authenticated" && session?.user?.role !== "SELLER") {
    return (
      <div className="p-6 text-center text-red-600">
        Hanya Penjual yang dapat mengakses halaman ini.
      </div>
    );
  }

  if (isModalOpen) {
    return (
      <div className="w-full space-y-5">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">
              {editingMaterial ? "Edit Material Toko" : "Tambah Material Baru"}
            </h1>
            {editingMaterial && (
              <p
                className="text-sm text-gray-500 mt-1 truncate max-w-md"
                title={editingMaterial.name}
              >
                Mengedit: {editingMaterial.name}
              </p>
            )}
          </div>
          {editingMaterial ? (
            <button
              type="button"
              onClick={() => handleDelete(editingMaterial.id)}
              disabled={isSubmittingModal}
              className="flex items-center text-sm text-red-600 hover:text-red-700 disabled:opacity-50 p-2 rounded-md hover:bg-red-50 transition-colors"
            >
              <FiTrash2 className="mr-1.5 h-4 w-4" /> Hapus
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCloseModal}
              className="text-sm text-teal-600 hover:underline"
            >
              Kembali ke Daftar Material
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full bg-white p-6 sm:p-8 rounded-lg shadow-sm border border-gray-200 space-y-6"
        >
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nama Material <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:border-teal-600 sm:text-sm"
              placeholder="Contoh: Bubble Wrap"
              disabled={isSubmittingModal}
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Deskripsi <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={(e) => {
                handleFormChange(e);
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              required
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:border-teal-600 sm:text-sm resize-none overflow-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              placeholder="Deskripsi singkat material, kondisi, dan kegunaannya"
              disabled={isSubmittingModal}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="quantity"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Jumlah (Opsional)
              </label>
              <input
                type="text"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:border-teal-600 sm:text-sm"
                placeholder="100"
                disabled={isSubmittingModal}
              />
            </div>
            <div>
              <label
                htmlFor="unit"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Satuan (Opsional)
              </label>
              <input
                type="text"
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:border-teal-600 sm:text-sm"
                placeholder="Roll, Lembar, Kg"
                disabled={isSubmittingModal}
              />
            </div>
          </div>

          <div className="pt-5 flex justify-end gap-3 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isSubmittingModal}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 shadow-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmittingModal}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 shadow-sm flex items-center disabled:opacity-70"
            >
              {isSubmittingModal ? (
                <FiLoader className="animate-spin mr-2 w-4 h-4" />
              ) : (
                <FiSave className="mr-2 w-4 h-4" />
              )}
              {editingMaterial ? "Simpan Perubahan" : "Tambah Material"}
            </button>
          </div>
        </form>

        <ConfirmDeleteDialog
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={confirmDeleteMaterial}
          title="Hapus Material"
          itemType="material"
          itemName={deleteTarget?.name}
          isDeleting={isDeleting}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br rounded-lg  py-2 px-2 sm:px-2 lg:px-2">
      <div className="max-w-full mx-auto">
        {/* Bagian Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-teal-100 rounded-xl shadow">
                <FiPackage className="w-7 h-7 text-teal-600" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">
                  Penawaran Material Toko
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">
                  Kelola daftar penawaran material untuk operasional toko Anda.
                </p>
              </div>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-md hover:shadow-lg font-medium text-sm sm:text-base"
            >
              <FiPlus className="w-5 h-5" />
              Tambah Material
            </button>
          </div>
        </div>

        {/* Daftar Material */}
        {isLoading && materials.length === 0 ? (
          <div className="text-center py-10">
            <FiLoader className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-3" />
            <p className="text-gray-500">Memuat material...</p>
          </div>
        ) : materials.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {materials.map((material) => (
              <div
                key={material.id}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-5 border border-gray-200 group"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-800 group-hover:text-teal-600 transition-colors">
                    {material.name}
                  </h3>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenModal(material)}
                      className="p-1.5 text-gray-500 hover:text-teal-600 hover:bg-teal-50 rounded-md"
                      title="Edit Material"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(material.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md"
                      title="Hapus Material"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-3">
                  {material.description}
                </p>
                {(material.quantity || material.unit) && (
                  <div className="bg-gray-100 rounded-md p-2.5 text-sm">
                    <span className="font-medium text-gray-700">
                      Penawaran:{" "}
                    </span>
                    <span className="text-teal-700 font-semibold">
                      {material.quantity || "-"} {material.unit || ""}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-white rounded-xl shadow-md">
            <FiPackage className="w-16 h-16 text-gray-300 mx-auto mb-6" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Belum Ada Penawaran Material
            </h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Mulai tambahkan Penawaran material untuk toko Anda agar terdata
              dengan baik.
            </p>
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium shadow-lg hover:shadow-xl"
            >
              <FiPlus className="w-5 h-5" />
              Tambah Material Pertama
            </button>
          </div>
        )}
      </div>

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteMaterial}
        title="Hapus Material"
        itemType="material"
        itemName={deleteTarget?.name}
        isDeleting={isDeleting}
      />
    </div>
  );
}
