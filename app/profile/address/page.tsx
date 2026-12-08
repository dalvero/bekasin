// app/profile/address/page.tsx
"use client";

import React, { useState, FormEvent, useEffect } from "react";
import {
  FiPlusCircle,
  FiEdit,
  FiTrash2,
  FiHome,
  FiMapPin,
  FiLoader,
} from "react-icons/fi";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useProfileCacheStore } from "@/app/store/profileCacheStore";

interface Address {
  id: string;
  label: string;
  recipientName: string;
  phoneNumber: string;
  fullAddress: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary: boolean;
}

const emptyAddress: Omit<Address, "id" | "isPrimary"> = {
  label: "",
  recipientName: "",
  phoneNumber: "",
  fullAddress: "",
  city: "",
  province: "",
  postalCode: "",
};

export default function AddressesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const userId = session?.user?.id;
  const getCache = useProfileCacheStore((s) => s.getEntry);
  const setCache = useProfileCacheStore((s) => s.setEntry);
  const cachedAddresses = getCache<Address[]>(userId, "addresses");

  const [addresses, setAddresses] = useState<Address[]>(cachedAddresses ?? []);
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<
    Address | Omit<Address, "id" | "isPrimary">
  >(emptyAddress);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(!cachedAddresses);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status !== "authenticated" || !userId) return;

    const existing = getCache<Address[]>(userId, "addresses");
    if (existing) {
      setAddresses(existing);
      setIsLoading(false);
    }

    const controller = new AbortController();
    const fetchAddresses = async () => {
      try {
        const response = await fetch("/api/profile/addresses", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Failed to fetch addresses");
        const data = await response.json();
        const nextAddresses: Address[] = data.addresses || [];
        setAddresses(nextAddresses);
        setCache<Address[]>(userId, "addresses", nextAddresses);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (!existing) {
          toast.error("Gagal memuat daftar alamat. Silakan coba lagi.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchAddresses();
    return () => controller.abort();
  }, [status, router, userId, getCache, setCache]);

  const updateAddresses = (updater: (prev: Address[]) => Address[]) => {
    setAddresses((prev) => {
      const next = updater(prev);
      setCache<Address[]>(userId, "addresses", next);
      return next;
    });
  };

  const openModalForAdd = () => {
    setIsEditMode(false);
    setEditingAddress(emptyAddress);
    setShowModal(true);
  };

  const openModalForEdit = (address: Address) => {
    setIsEditMode(true);
    setEditingAddress(address);
    setShowModal(true);
  };

  const handleSetPrimary = async (id: string) => {
    try {
      const response = await fetch("/api/profile/addresses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isPrimary: true }),
      });

      if (!response.ok) throw new Error("Failed to update primary address");

      updateAddresses((prev) =>
        prev.map((addr) => ({ ...addr, isPrimary: addr.id === id }))
      );
      toast.success("Alamat utama berhasil diubah.");
    } catch {
      toast.error("Gagal mengubah alamat utama. Silakan coba lagi.");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus alamat ini?"))
      return;

    try {
      const response = await fetch(`/api/profile/addresses?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete address");

      updateAddresses((prev) => prev.filter((addr) => addr.id !== id));
      toast.success("Alamat berhasil dihapus.");
    } catch {
      toast.error("Gagal menghapus alamat. Silakan coba lagi.");
    }
  };

  const handleSubmitAddress = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const addressData = {
      label: formData.get("label") as string,
      recipientName: formData.get("recipientName") as string,
      phoneNumber: formData.get("phoneNumber") as string,
      fullAddress: formData.get("fullAddress") as string,
      city: formData.get("city") as string,
      province: formData.get("province") as string,
      postalCode: formData.get("postalCode") as string,
    };

    try {
      if (isEditMode && (editingAddress as Address).id) {
        const response = await fetch("/api/profile/addresses", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: (editingAddress as Address).id,
            ...addressData,
          }),
        });

        if (!response.ok) throw new Error("Failed to update address");

        const { address } = await response.json();
        updateAddresses((prev) =>
          prev.map((addr) => (addr.id === address.id ? address : addr))
        );
        toast.success("Alamat berhasil diperbarui.");
      } else {
        const response = await fetch("/api/profile/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(addressData),
        });

        if (!response.ok) throw new Error("Failed to add address");

        const { address } = await response.json();
        updateAddresses((prev) => [...prev, address]);
        toast.success("Alamat baru berhasil ditambahkan.");
      }
      setShowModal(false);
    } catch {
      toast.error(
        `Gagal ${isEditMode ? "memperbarui" : "menambahkan"} alamat. Silakan coba lagi.`
      );
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[45vh]">
        <FiLoader className="w-6 h-6 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div>
          <h1 className="text-lg font-bold text-gray-800 flex items-center">
            <FiMapPin className="mr-2 text-teal-600 w-4 h-4" />
            Daftar Alamat
          </h1>
          <p className="text-xs text-gray-500">
            Kelola alamat pengiriman Anda
          </p>
        </div>
        <button
          type="button"
          onClick={openModalForAdd}
          className="cursor-pointer inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white font-medium py-1.5 px-3 rounded-lg text-xs sm:text-sm transition-colors"
        >
          <FiPlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Tambah Alamat</span>
          <span className="sm:hidden">Tambah</span>
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="text-center py-10 rounded-lg border border-dashed border-gray-200">
          <FiMapPin className="mx-auto h-9 w-9 text-gray-300" />
          <p className="mt-2 text-xs sm:text-sm text-gray-500">
            Anda belum memiliki alamat tersimpan.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`bg-white p-3.5 sm:p-4 rounded-lg border border-l-4 ${
                address.isPrimary
                  ? "border-gray-200 border-l-teal-600 bg-teal-50/20"
                  : "border-gray-200 border-l-gray-300"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2.5">
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-800">
                      {address.label}
                    </h3>
                    {address.isPrimary && (
                      <span className="text-[11px] bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                        Utama
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-700 font-medium">
                    {address.recipientName} ({address.phoneNumber})
                  </p>
                  <p className="text-xs text-gray-600">{address.fullAddress}</p>
                  <p className="text-xs text-gray-500">
                    {address.city}, {address.province} {address.postalCode}
                  </p>
                </div>

                <div className="flex flex-row sm:flex-col items-center sm:items-end gap-1.5 flex-wrap">
                  {!address.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(address.id)}
                      className="cursor-pointer text-xs inline-flex items-center text-teal-600 hover:text-teal-800 px-2 py-1 rounded-md hover:bg-teal-50 whitespace-nowrap"
                      title="Jadikan Alamat Utama"
                    >
                      <FiHome className="mr-1 w-3.5 h-3.5" />
                      Jadikan Utama
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openModalForEdit(address)}
                    className="cursor-pointer text-xs inline-flex items-center text-gray-600 hover:text-teal-700 px-2 py-1 rounded-md hover:bg-gray-100 whitespace-nowrap"
                    title="Edit Alamat"
                  >
                    <FiEdit className="mr-1 w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(address.id)}
                    className="cursor-pointer text-xs inline-flex items-center text-red-600 hover:text-red-800 px-2 py-1 rounded-md hover:bg-red-50 whitespace-nowrap"
                    title="Hapus Alamat"
                  >
                    <FiTrash2 className="mr-1 w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah/Edit Alamat */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/30 flex items-center justify-center z-[1000] p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white p-5 rounded-xl shadow-xl w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-gray-800 mb-3">
              {isEditMode ? "Edit Alamat" : "Tambah Alamat Baru"}
            </h2>
            <form onSubmit={handleSubmitAddress} className="space-y-3">
              <div>
                <label
                  htmlFor="label"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  Label Alamat
                </label>
                <input
                  type="text"
                  name="label"
                  id="label"
                  defaultValue={editingAddress.label}
                  placeholder="Contoh: Rumah, Kantor"
                  required
                  className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="recipientName"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Nama Penerima
                  </label>
                  <input
                    type="text"
                    name="recipientName"
                    id="recipientName"
                    defaultValue={editingAddress.recipientName}
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5 bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="phoneNumber"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    id="phoneNumber"
                    defaultValue={editingAddress.phoneNumber}
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5 bg-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="fullAddress"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  Alamat Lengkap
                </label>
                <textarea
                  name="fullAddress"
                  id="fullAddress"
                  rows={2}
                  defaultValue={editingAddress.fullAddress}
                  placeholder="Nama Jalan, Nomor Rumah, RT/RW, Kelurahan"
                  required
                  className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5 bg-white resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label
                    htmlFor="city"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Kota/Kabupaten
                  </label>
                  <input
                    type="text"
                    name="city"
                    id="city"
                    defaultValue={editingAddress.city}
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5 bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="province"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Provinsi
                  </label>
                  <input
                    type="text"
                    name="province"
                    id="province"
                    defaultValue={editingAddress.province}
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5 bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="postalCode"
                    className="block text-xs font-medium text-gray-700 mb-1"
                  >
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    id="postalCode"
                    defaultValue={editingAddress.postalCode}
                    required
                    className="w-full border border-gray-300 rounded-md focus:outline-none focus:border-teal-500 text-sm px-2.5 py-1.5 bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="cursor-pointer px-3.5 py-1.5 text-xs sm:text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-md"
                >
                  {isEditMode ? "Simpan Perubahan" : "Tambah Alamat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
