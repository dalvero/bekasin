/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
// app/profile/addresses/page.tsx
"use client";

import React, { useState, FormEvent, useEffect } from "react";
import {
  FiPlusCircle,
  FiEdit,
  FiTrash2,
  FiHome,
  FiCheckCircle,
  FiXCircle,
  FiMapPin,
  FiLoader,
} from "react-icons/fi";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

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
  const { status } = useSession();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<
    Address | Omit<Address, "id" | "isPrimary">
  >(emptyAddress);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });

  // Fetch addresses when component mounts
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      fetchAddresses();
    }
  }, [status, router]);

  const fetchAddresses = async () => {
    try {
      const response = await fetch("/api/profile/addresses");
      if (!response.ok) throw new Error("Failed to fetch addresses");
      const data = await response.json();
      setAddresses(data.addresses);
    } catch {
      handleShowNotification(
        "Gagal memuat daftar alamat. Silakan coba lagi.",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification({ show: false, message: "", type: "success" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification.show]);

  const handleShowNotification = (
    message: string,
    type: "success" | "error"
  ) => {
    setNotification({ show: true, message, type });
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

      setAddresses((prevAddresses) =>
        prevAddresses.map((addr) =>
          addr.id === id
            ? { ...addr, isPrimary: true }
            : { ...addr, isPrimary: false }
        )
      );
      handleShowNotification("Alamat utama berhasil diubah.", "success");
    } catch {
      handleShowNotification(
        "Gagal mengubah alamat utama. Silakan coba lagi.",
        "error"
      );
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

      setAddresses((prevAddresses) =>
        prevAddresses.filter((addr) => addr.id !== id)
      );
      handleShowNotification("Alamat berhasil dihapus.", "success");
    } catch {
      handleShowNotification(
        "Gagal menghapus alamat. Silakan coba lagi.",
        "error"
      );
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
        // Edit existing address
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
        setAddresses((prevAddresses) =>
          prevAddresses.map((addr) => (addr.id === address.id ? address : addr))
        );
        handleShowNotification("Alamat berhasil diperbarui.", "success");
      } else {
        // Add new address
        const response = await fetch("/api/profile/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(addressData),
        });

        if (!response.ok) throw new Error("Failed to add address");

        const { address } = await response.json();
        setAddresses((prevAddresses) => [...prevAddresses, address]);
        handleShowNotification("Alamat baru berhasil ditambahkan.", "success");
      }
      setShowModal(false);
    } catch {
      handleShowNotification(
        `Gagal ${isEditMode ? "memperbarui" : "menambahkan"} alamat. Silakan coba lagi.`,
        "error"
      );
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <FiLoader className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="animate-fadeIn p-4 sm:p-6 lg:p-8 min-h-screen">
      {/* Elegant Notification */}
      {notification.show && (
        <div
          className={`fixed top-4 right-4 z-50 p-3 sm:p-4 rounded-lg shadow-xl text-white transition-all duration-300 ease-in-out transform max-w-xs sm:max-w-sm ${
            notification.type === "success" ? "bg-green-500" : "bg-red-500"
          } ${
            notification.show
              ? "translate-x-0 opacity-100"
              : "translate-x-full opacity-0"
          }`}
        >
          <div className="flex items-center">
            {notification.type === "success" ? (
              <FiCheckCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
            ) : (
              <FiXCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
            )}
            <span className="text-sm sm:text-base">{notification.message}</span>
            <button
              onClick={() => setNotification({ ...notification, show: false })}
              className="ml-2 text-lg sm:text-xl font-bold leading-none flex-shrink-0"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 sm:mb-8 space-y-4 sm:space-y-0">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 flex items-center">
          <FiMapPin className="mr-2 sm:mr-3 text-teal-600" /> Daftar Alamat
        </h1>
        <button
          onClick={openModalForAdd}
          className="flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg shadow-md transition duration-150 ease-in-out transform hover:scale-105 text-sm sm:text-base"
        >
          <FiPlusCircle className="mr-1 sm:mr-2" />
          <span className="hidden sm:inline">Tambah Alamat Baru</span>
          <span className="sm:hidden">Tambah</span>
        </button>
      </div>

      {addresses.length === 0 ? (
        <p className="text-gray-600 text-center py-10 text-sm sm:text-base">
          Anda belum memiliki alamat tersimpan.
        </p>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`bg-white p-4 sm:p-6 rounded-xl shadow-lg border-l-4 ${
                address.isPrimary ? "border-green-500" : "border-gray-300"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start space-y-3 sm:space-y-0">
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">
                    {address.label}{" "}
                    {address.isPrimary && (
                      <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        Utama
                      </span>
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 mb-1">
                    {address.recipientName} ({address.phoneNumber})
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 mb-1">
                    {address.fullAddress}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600">
                    {address.city}, {address.province} {address.postalCode}
                  </p>
                </div>
                <div className="flex flex-row sm:flex-col items-center sm:items-end space-x-2 sm:space-x-0 sm:space-y-2 flex-wrap">
                  {!address.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(address.id)}
                      className="text-xs flex items-center text-green-600 hover:text-green-800 transition duration-150 p-1.5 rounded-md hover:bg-green-50 whitespace-nowrap"
                      title="Jadikan Alamat Utama"
                    >
                      <FiHome className="mr-1" />
                      <span className="hidden sm:inline">Jadikan Utama</span>
                      <span className="sm:hidden">Utama</span>
                    </button>
                  )}
                  <button
                    onClick={() =>
                      router.push(`/profile/addresses/${address.id}/edit`)
                    }
                    className="text-xs flex items-center text-teal-600 hover:text-teal-800 transition duration-150 p-1.5 rounded-md hover:bg-teal-50 whitespace-nowrap"
                    title="Edit Alamat"
                  >
                    <FiEdit className="mr-1" /> Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAddress(address.id)}
                    className="text-xs flex items-center text-red-600 hover:text-red-800 transition duration-150 p-1.5 rounded-md hover:bg-red-50 whitespace-nowrap"
                    title="Hapus Alamat"
                  >
                    <FiTrash2 className="mr-1" /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add/Edit Alamat */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 bg-opacity-50 mt-18 sm:mt-10 backdrop-blur-sm flex items-center justify-center z-40 p-4">
          <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-xl shadow-2xl w-full max-w-sm sm:max-w-md lg:max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4 sm:mb-6">
              {isEditMode ? "Edit Alamat" : "Tambah Alamat Baru"}
            </h2>
            <form
              onSubmit={handleSubmitAddress}
              className="space-y-3 sm:space-y-4"
            >
              <div>
                <label
                  htmlFor="label"
                  className="block text-sm font-medium text-gray-700 mb-1"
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
                  className="w-full border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-sm p-2 bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="recipientName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Nama Penerima
                </label>
                <input
                  type="text"
                  name="recipientName"
                  id="recipientName"
                  defaultValue={editingAddress.recipientName}
                  required
                  className="w-full border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-sm p-2 bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Nomor Telepon
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  id="phoneNumber"
                  defaultValue={editingAddress.phoneNumber}
                  required
                  className="w-full border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-sm p-2 bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="fullAddress"
                  className="block text-sm font-medium text-gray-700 mb-1"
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
                  className="w-full border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-sm p-2 bg-white"
                ></textarea>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <div>
                  <label
                    htmlFor="city"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Kota/Kabupaten
                  </label>
                  <input
                    type="text"
                    name="city"
                    id="city"
                    defaultValue={editingAddress.city}
                    required
                    className="w-full border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-sm p-2 bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="province"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Provinsi
                  </label>
                  <input
                    type="text"
                    name="province"
                    id="province"
                    defaultValue={editingAddress.province}
                    required
                    className="w-full border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-sm p-2 bg-white"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                  <label
                    htmlFor="postalCode"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    id="postalCode"
                    defaultValue={editingAddress.postalCode}
                    required
                    className="w-full border border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-sm p-2 bg-white"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 mt-6 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition duration-150"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-md transition duration-150"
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
