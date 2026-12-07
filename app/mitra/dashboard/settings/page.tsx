"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { FiLock, FiMail, FiShield, FiBell } from "react-icons/fi";
import { toast } from "react-hot-toast";

export default function MitraSettingsPage() {
  const { data: session } = useSession();
  const [emailNotifications, setEmailNotifications] = useState({
    newMessage: true,
    orderUpdates: true,
    marketingEmails: false,
  });

  const handleToggleNotification = (key: keyof typeof emailNotifications) => {
    setEmailNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveNotificationSettings = async () => {
    try {
      const response = await fetch("/api/mitra/settings/notifications", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emailNotifications),
      });

      if (!response.ok) {
        throw new Error("Failed to update notification settings");
      }

      toast.success("Pengaturan notifikasi berhasil disimpan");
    } catch (error) {
      console.error("Error updating notification settings:", error);
      toast.error("Gagal menyimpan pengaturan notifikasi");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8">
      <div className="bg-white rounded-lg sm:rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 bg-gradient-to-r from-teal-600 to-teal-800">
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Pengaturan Akun
          </h1>
        </div>

        <div className="p-4 sm:p-6 space-y-6 sm:space-y-8">
          <section>
            <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <FiShield className="w-5 h-5 mr-2 flex-shrink-0" />
              Keamanan
            </h2>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 text-sm sm:text-base">
                    Kata Sandi
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Ubah kata sandi akun Anda
                  </p>
                </div>
                <button
                  onClick={() => toast.error("Fitur dalam pengembangan")}
                  className="flex items-center justify-center px-4 py-2 text-sm text-teal-600 bg-teal-50 rounded-md hover:bg-teal-100 transition-colors w-full sm:w-auto touch-manipulation"
                >
                  <FiLock className="w-4 h-4 mr-2" />
                  Ubah
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 text-sm sm:text-base">
                    Email
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1 break-all">
                    {session?.user?.email || "Email tidak tersedia"}
                  </p>
                </div>
                <button
                  onClick={() => toast.error("Fitur dalam pengembangan")}
                  className="flex items-center justify-center px-4 py-2 text-sm text-teal-600 bg-teal-50 rounded-md hover:bg-teal-100 transition-colors w-full sm:w-auto touch-manipulation"
                >
                  <FiMail className="w-4 h-4 mr-2" />
                  Verifikasi
                </button>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <FiBell className="w-5 h-5 mr-2 flex-shrink-0" />
              Notifikasi Email
            </h2>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center justify-between gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 text-sm sm:text-base">
                    Pesan Baru
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Dapatkan notifikasi saat ada pesan baru
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={emailNotifications.newMessage}
                    onChange={() => handleToggleNotification("newMessage")}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 text-sm sm:text-base">
                    Update Pesanan
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Dapatkan notifikasi saat ada update pesanan
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={emailNotifications.orderUpdates}
                    onChange={() => handleToggleNotification("orderUpdates")}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 text-sm sm:text-base">
                    Email Marketing
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Dapatkan info promo dan penawaran khusus
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={emailNotifications.marketingEmails}
                    onChange={() => handleToggleNotification("marketingEmails")}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                </label>
              </div>

              <div className="flex justify-end mt-4">
                <button
                  onClick={handleSaveNotificationSettings}
                  className="w-full sm:w-auto px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors font-medium text-sm sm:text-base touch-manipulation"
                >
                  Simpan Pengaturan Notifikasi
                </button>
              </div>
            </div>
          </section>

          <section className="border-t pt-6 sm:pt-8">
            <div className="bg-red-50 p-4 rounded-lg">
              <h2 className="text-lg font-medium text-red-800 mb-2">
                Zona Berbahaya
              </h2>
              <p className="text-xs sm:text-sm text-red-600 mb-4 leading-relaxed">
                Menghapus akun mitra Anda akan menghapus semua data dan tidak
                dapat dikembalikan.
              </p>
              <button
                onClick={() => toast.error("Fitur dalam pengembangan")}
                className="w-full sm:w-auto px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors font-medium text-sm sm:text-base touch-manipulation"
              >
                Hapus Akun Mitra
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
