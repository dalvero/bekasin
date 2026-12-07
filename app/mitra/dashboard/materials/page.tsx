"use client";

import { useState, useEffect } from "react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiLoader,
  FiPackage,
  FiX,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

interface MaterialNeed {
  id: string;
  name: string;
  description: string;
  quantity?: string;
  unit?: string;
}

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<MaterialNeed[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<MaterialNeed | null>(
    null
  );
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    quantity: "",
    unit: "",
  });

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const response = await fetch("/api/mitra/materials");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMaterials(data.materials);
    } catch (error) {
      console.error("Error fetching materials:", error);
      toast.error("Gagal memuat data material");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/mitra/materials", {
        method: editingMaterial ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingMaterial && { id: editingMaterial.id }),
          ...formData,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      toast.success(
        editingMaterial
          ? "Material berhasil diperbarui"
          : "Material berhasil ditambahkan"
      );
      setIsModalOpen(false);
      setEditingMaterial(null);
      setFormData({ name: "", description: "", quantity: "", unit: "" });
      fetchMaterials();
    } catch (error) {
      console.error("Error saving material:", error);
      toast.error("Gagal menyimpan material");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus material ini?")) return;

    try {
      const response = await fetch(`/api/mitra/materials/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }

      toast.success("Material berhasil dihapus");
      fetchMaterials();
    } catch (error) {
      console.error("Error deleting material:", error);
      toast.error("Gagal menghapus material");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 flex justify-center items-center">
        <div className="text-center">
          <FiLoader className="w-8 h-8 sm:w-10 sm:h-10 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium text-sm sm:text-base">
            Memuat data material...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br rounded-lg from-slate-50 to-gray-100">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 sm:p-3 bg-teal-100 rounded-xl">
                <FiPackage className="w-5 h-5 sm:w-6 sm:h-6 text-teal-600" />
              </div>
              <div className="flex-1">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1">
                  Kebutuhan Material
                </h1>
                <p className="text-gray-600 text-sm sm:text-base">
                  Kelola daftar kebutuhan material untuk proyek Anda
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setEditingMaterial(null);
                  setFormData({
                    name: "",
                    description: "",
                    quantity: "",
                    unit: "",
                  });
                  setIsModalOpen(true);
                }}
                className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium text-sm sm:text-base"
              >
                <FiPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden xs:inline">Tambah Material</span>
                <span className="xs:hidden">Tambah</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {materials.length > 0 ? (
            materials.map((material) => (
              <div
                key={material.id}
                className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-teal-100 p-4 sm:p-6 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-blue-500"></div>

                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 group-hover:text-teal-700 transition-colors line-clamp-2">
                      {material.name}
                    </h3>
                    <p className="text-gray-600 leading-relaxed line-clamp-3 text-sm sm:text-base">
                      {material.description}
                    </p>
                  </div>
                </div>

                {material.quantity && material.unit && (
                  <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="w-2 h-2 bg-teal-500 rounded-full flex-shrink-0"></div>
                      <span className="text-xs sm:text-sm font-medium text-gray-700">
                        Kebutuhan:
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-teal-700">
                        {material.quantity} {material.unit}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => {
                      setEditingMaterial(material);
                      setFormData({
                        name: material.name,
                        description: material.description,
                        quantity: material.quantity || "",
                        unit: material.unit || "",
                      });
                      setIsModalOpen(true);
                    }}
                    className="p-2 sm:p-2.5 text-gray-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all duration-200"
                    title="Edit Material"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(material.id)}
                    className="p-2 sm:p-2.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                    title="Hapus Material"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full">
              <div className="text-center py-12 sm:py-16 px-4">
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full mb-4 sm:mb-6">
                  <FiPackage className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                  Belum ada material
                </h3>
                <p className="text-gray-600 mb-4 sm:mb-6 max-w-md mx-auto text-sm sm:text-base">
                  Mulai dengan menambahkan kebutuhan material pertama untuk
                  proyek Anda
                </p>
                <button
                  onClick={() => {
                    setEditingMaterial(null);
                    setFormData({
                      name: "",
                      description: "",
                      quantity: "",
                      unit: "",
                    });
                    setIsModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-medium text-sm sm:text-base"
                >
                  <FiPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                  Tambah Material Pertama
                </button>
              </div>
            </div>
          )}
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-2xl font-bold text-gray-900">
                    {editingMaterial ? "Edit Material" : "Tambah Material"}
                  </h2>
                  <p className="text-gray-600 mt-1 text-sm sm:text-base">
                    {editingMaterial
                      ? "Perbarui informasi material"
                      : "Tambahkan kebutuhan material baru"}
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors ml-2"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-4 sm:p-6 space-y-4 sm:space-y-6"
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Nama Material *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 placeholder-gray-400 text-sm sm:text-base"
                      placeholder="Masukkan nama material"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Deskripsi *
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows={4}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 placeholder-gray-400 resize-none text-sm sm:text-base"
                      placeholder="Berikan deskripsi detail tentang material"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Jumlah
                      </label>
                      <input
                        type="text"
                        value={formData.quantity}
                        onChange={(e) =>
                          setFormData({ ...formData, quantity: e.target.value })
                        }
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 placeholder-gray-400 text-sm sm:text-base"
                        placeholder="100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Satuan
                      </label>
                      <input
                        type="text"
                        value={formData.unit}
                        onChange={(e) =>
                          setFormData({ ...formData, unit: e.target.value })
                        }
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 placeholder-gray-400 text-sm sm:text-base"
                        placeholder="kg, meter, buah"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 sm:pt-6 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 text-gray-700 font-medium hover:bg-gray-50 border border-gray-200 rounded-xl transition-colors text-sm sm:text-base order-2 sm:order-1"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-teal-600 to-teal-700 text-white font-medium rounded-xl hover:from-teal-700 hover:to-teal-800 transition-all duration-200 shadow-lg hover:shadow-xl text-sm sm:text-base order-1 sm:order-2"
                  >
                    {editingMaterial ? "Simpan Perubahan" : "Tambah Material"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
