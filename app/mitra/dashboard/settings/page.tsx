"use client";

import { useState } from "react";
import Link from "next/link";
import { FiBell, FiSave, FiUser } from "react-icons/fi";
import { toast } from "react-hot-toast";

export default function MitraSettingsPage() {
  const [emailNotifications, setEmailNotifications] = useState({
    newMessage: true,
    orderUpdates: true,
    marketingEmails: false,
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleToggleNotification = (key: keyof typeof emailNotifications) => {
    setEmailNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveNotificationSettings = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/mitra/settings/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailNotifications),
      });

      if (!response.ok) {
        throw new Error("Failed to update notification settings");
      }

      toast.success("Pengaturan notifikasi berhasil disimpan");
    } catch (error) {
      console.error("Error updating notification settings:", error);
      toast.error("Gagal menyimpan pengaturan notifikasi");
    } finally {
      setIsSaving(false);
    }
  };

  const notificationOptions: {
    key: keyof typeof emailNotifications;
    title: string;
    desc: string;
  }[] = [
    {
      key: "newMessage",
      title: "Pesan Baru",
      desc: "Dapatkan notifikasi saat ada pesan baru dari calon klien.",
    },
    {
      key: "orderUpdates",
      title: "Update Aktivitas & Permintaan",
      desc: "Dapatkan notifikasi saat ada pembaruan permintaan layanan/material.",
    },
    {
      key: "marketingEmails",
      title: "Info & Promo Mitra",
      desc: "Dapatkan informasi program dan penawaran khusus untuk mitra.",
    },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-900">
            Pengaturan Mitra
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Atur preferensi notifikasi operasional usaha mitra Anda.
          </p>
        </div>
        <Link
          href="/mitra/dashboard/profile"
          className="text-sm text-teal-600 hover:underline"
        >
          Ubah Profil & Lokasi Usaha
        </Link>
      </div>

      <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <FiBell className="w-4 h-4 text-teal-600 shrink-0" />
          <h2 className="text-sm sm:text-base font-semibold text-gray-900">
            Preferensi Notifikasi Email
          </h2>
        </div>

        <div className="space-y-3">
          {notificationOptions.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 p-4 bg-gray-50 border border-gray-100 rounded-lg"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  {item.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={emailNotifications[item.key]}
                  onChange={() => handleToggleNotification(item.key)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600" />
              </label>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-teal-700"
          >
            <FiUser className="w-3.5 h-3.5" />
            Keamanan akun (email & kata sandi) dikelola di Profil Saya.
          </Link>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveNotificationSettings}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-sm font-medium shadow-sm disabled:opacity-60"
          >
            <FiSave className="w-4 h-4" />
            {isSaving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </div>
    </div>
  );
}
