"use client";

import { useState, useEffect } from "react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiLoader,
  FiSettings,
  FiX,
  FiDollarSign,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

interface Service {
  id: string;
  name: string;
  description: string;
  price?: string;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch("/api/mitra/services");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setServices(data.services);
    } catch (error) {
      console.error("Error fetching services:", error);
      toast.error("Gagal memuat data jasa");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/mitra/services", {
        method: editingService ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingService && { id: editingService.id }),
          ...formData,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      toast.success(
        editingService
          ? "Jasa berhasil diperbarui"
          : "Jasa berhasil ditambahkan"
      );
      setIsModalOpen(false);
      setEditingService(null);
      setFormData({ name: "", description: "", price: "" });
      fetchServices();
    } catch (error) {
      console.error("Error saving service:", error);
      toast.error("Gagal menyimpan jasa");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus jasa ini?")) return;

    try {
      const response = await fetch(`/api/mitra/services/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }

      toast.success("Jasa berhasil dihapus");
      fetchServices();
    } catch (error) {
      console.error("Error deleting service:", error);
      toast.error("Gagal menghapus jasa");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 flex justify-center items-center">
        <div className="text-center">
          <FiLoader className="w-10 h-10 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Memuat data jasa...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br rounded-lg from-slate-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 sm:p-3 bg-gradient-to-br from-teal-100 to-blue-100 rounded-xl flex-shrink-0">
                <FiSettings className="w-5 h-5 sm:w-6 sm:h-6 text-teal-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 leading-tight">
                  Jasa yang Ditawarkan
                </h1>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  Kelola layanan dan jasa yang Anda tawarkan kepada klien
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setEditingService(null);
                setFormData({ name: "", description: "", price: "" });
                setIsModalOpen(true);
              }}
              className="flex items-center justify-center gap-2 px-4 py-3 sm:px-6 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium text-sm sm:text-base w-full sm:w-auto"
            >
              <FiPlus className="w-4 h-4 sm:w-5 sm:h-5" />
              Tambah Jasa
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {services.length > 0 ? (
            services.map((service) => (
              <div
                key={service.id}
                className="group bg-white rounded-xl sm:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-teal-100 overflow-hidden"
              >
                <div className="h-1 bg-gradient-to-r from-teal-500 to-blue-500"></div>

                <div className="p-4 sm:p-6">
                  <div className="flex justify-between items-start mb-3 sm:mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 group-hover:text-teal-700 transition-colors leading-tight">
                        {service.name}
                      </h3>
                      <p className="text-sm sm:text-base text-gray-600 leading-relaxed line-clamp-3">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  {service.price && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 mb-3 sm:mb-4">
                      <div className="flex items-center gap-2">
                        <FiDollarSign className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <span className="text-xs sm:text-sm font-medium text-gray-700">
                          Mulai dari
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-green-700 truncate">
                          {service.price}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-3 sm:pt-4 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setEditingService(service);
                        setFormData({
                          name: service.name,
                          description: service.description,
                          price: service.price || "",
                        });
                        setIsModalOpen(true);
                      }}
                      className="p-2.5 text-gray-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all duration-200 touch-manipulation"
                      title="Edit Jasa"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(service.id)}
                      className="p-2.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 touch-manipulation"
                      title="Hapus Jasa"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full">
              <div className="text-center py-12 sm:py-16 px-4">
                <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-teal-100 to-blue-100 rounded-full mb-4 sm:mb-6">
                  <FiSettings className="w-6 h-6 sm:w-8 sm:h-8 text-teal-600" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                  Belum ada jasa
                </h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6 max-w-md mx-auto">
                  Mulai dengan menambahkan layanan atau jasa pertama yang Anda
                  tawarkan
                </p>
                <button
                  onClick={() => {
                    setEditingService(null);
                    setFormData({ name: "", description: "", price: "" });
                    setIsModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-3 sm:px-6 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-medium text-sm sm:text-base"
                >
                  <FiPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                  Tambah Jasa Pertama
                </button>
              </div>
            </div>
          )}
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl sm:rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-300">
              {/* Header Modal */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-xl sm:rounded-t-2xl">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                    {editingService ? "Edit Jasa" : "Tambah Jasa"}
                  </h2>
                  <p className="text-sm sm:text-base text-gray-600 mt-1">
                    {editingService
                      ? "Perbarui informasi jasa yang ditawarkan"
                      : "Tambahkan jasa atau layanan baru"}
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors ml-2 touch-manipulation"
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
                      Nama Jasa *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-3 py-3 sm:px-4 text-sm sm:text-base border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
                      placeholder="Masukkan nama jasa atau layanan"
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
                      className="w-full px-3 py-3 sm:px-4 text-sm sm:text-base border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 placeholder-gray-400 resize-none"
                      placeholder="Berikan deskripsi detail tentang jasa yang ditawarkan"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Harga (Opsional)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: e.target.value })
                        }
                        placeholder="Contoh: Rp 500.000 atau Rp 100.000/jam"
                        className="w-full px-3 py-3 pl-9 sm:px-4 sm:pl-10 text-sm sm:text-base border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
                      />
                      <FiDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Opsional - Kosongkan jika harga akan dibahas langsung
                      dengan klien
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 sm:pt-6 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="w-full sm:w-auto px-4 py-3 sm:px-6 text-gray-700 font-medium hover:bg-gray-50 border border-gray-200 rounded-xl transition-colors text-sm sm:text-base order-2 sm:order-1"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-4 py-3 sm:px-6 bg-gradient-to-r from-teal-600 to-teal-700 text-white font-medium rounded-xl hover:from-teal-700 hover:to-teal-800 transition-all duration-200 shadow-lg hover:shadow-xl text-sm sm:text-base order-1 sm:order-2"
                  >
                    {editingService ? "Simpan Perubahan" : "Tambah Jasa"}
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
