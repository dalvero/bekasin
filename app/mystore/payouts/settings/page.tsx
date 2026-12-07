/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
// app/mystore/payouts/settings/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  FiCreditCard,
  FiDollarSign,
  FiSettings,
  FiSave,
  FiAlertCircle,
  FiCheck,
  FiArrowLeft,
  FiUser,
  FiCalendar,
} from "react-icons/fi";
import Link from "next/link";

interface PayoutSettings {
  bankAccount: {
    accountNumber: string;
    accountName: string;
    bankName: string;
    bankCode: string;
  };
  minimumPayout: number;
  autoPayoutEnabled: boolean;
  payoutSchedule: "WEEKLY" | "MONTHLY";
  taxSettings: {
    npwp: string;
    taxRate: number;
  };
}

export default function PayoutSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [settings, setSettings] = useState<PayoutSettings>({
    bankAccount: {
      accountNumber: "",
      accountName: "",
      bankName: "",
      bankCode: "",
    },
    minimumPayout: 50000,
    autoPayoutEnabled: false,
    payoutSchedule: "WEEKLY",
    taxSettings: {
      npwp: "",
      taxRate: 0,
    },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });

  const bankOptions = [
    { code: "BCA", name: "Bank Central Asia" },
    { code: "BNI", name: "Bank Negara Indonesia" },
    { code: "BRI", name: "Bank Rakyat Indonesia" },
    { code: "MANDIRI", name: "Bank Mandiri" },
    { code: "CIMB", name: "CIMB Niaga" },
    { code: "PERMATA", name: "Bank Permata" },
    { code: "DANAMON", name: "Bank Danamon" },
    { code: "BSI", name: "Bank Syariah Indonesia" },
  ];

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      fetchSettings();
    }
  }, [status, router]);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/mystore/payouts/settings");
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/mystore/payouts/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        showNotification("Pengaturan berhasil disimpan", "success");
      } else {
        throw new Error("Failed to save settings");
      }
    } catch (error) {
      showNotification("Gagal menyimpan pengaturan", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const showNotification = (message: string, type: "success" | "error") => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "success" });
    }, 3000);
  };

  const handleInputChange = (field: string, value: any) => {
    setSettings((prev) => {
      const keys = field.split(".");
      if (keys.length === 1) {
        return { ...prev, [field]: value };
      } else {
        return {
          ...prev,
          [keys[0]]: {
            ...(prev[keys[0] as keyof PayoutSettings] as any),
            [keys[1]]: value,
          },
        };
      }
    });
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="animate-pulse px-4 sm:px-6 lg:px-8">
        <div className="h-8 bg-gray-200 rounded mb-6 w-64"></div>
        <div className="space-y-6">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="h-32 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Notification */}
      {notification.show && (
        <div
          className={`fixed top-20 right-2 sm:right-5 z-50 p-3 sm:p-4 rounded-lg shadow-xl text-white transition-all duration-300 ease-in-out transform max-w-xs sm:max-w-sm ${
            notification.type === "success" ? "bg-green-500" : "bg-red-500"
          }`}
        >
          <div className="flex items-center">
            <span className="text-sm sm:text-base break-words">
              {notification.message}
            </span>
            <button
              onClick={() => setNotification({ ...notification, show: false })}
              className="ml-2 sm:ml-4 text-lg sm:text-xl font-bold leading-none flex-shrink-0"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/mystore/payouts"
            className="inline-flex items-center justify-center p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
            Pengaturan Pencairan
          </h1>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <>
              <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
              Menyimpan...
            </>
          ) : (
            <>
              <FiSave className="mr-2 h-4 w-4" />
              Simpan
            </>
          )}
        </button>
      </div>

      {/* Bank Account Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 flex items-center">
            <FiCreditCard className="mr-2 h-5 w-5" />
            Rekening Bank
          </h3>
        </div>
        <div className="px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Bank
              </label>
              <select
                value={settings.bankAccount.bankCode}
                onChange={(e) => {
                  const selectedBank = bankOptions.find(
                    (bank) => bank.code === e.target.value
                  );
                  handleInputChange("bankAccount.bankCode", e.target.value);
                  handleInputChange(
                    "bankAccount.bankName",
                    selectedBank?.name || ""
                  );
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Pilih Bank</option>
                {bankOptions.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Pemilik Rekening
              </label>
              <input
                type="text"
                value={settings.bankAccount.accountName}
                onChange={(e) =>
                  handleInputChange("bankAccount.accountName", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Masukkan nama pemilik rekening"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nomor Rekening
            </label>
            <input
              type="text"
              value={settings.bankAccount.accountNumber}
              onChange={(e) =>
                handleInputChange("bankAccount.accountNumber", e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Masukkan nomor rekening"
            />
          </div>
        </div>
      </div>

      {/* Payout Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 flex items-center">
            <FiDollarSign className="mr-2 h-5 w-5" />
            Pengaturan Pencairan
          </h3>
        </div>
        <div className="px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Pencairan (IDR)
            </label>
            <input
              type="number"
              value={settings.minimumPayout}
              onChange={(e) =>
                handleInputChange("minimumPayout", Number(e.target.value))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              min="50000"
              step="10000"
            />
            <p className="text-xs text-gray-500 mt-1">
              Minimum pencairan adalah Rp 50.000
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Pencairan Otomatis
              </label>
              <p className="text-xs text-gray-500">
                Otomatis cairkan dana sesuai jadwal
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoPayoutEnabled}
                onChange={(e) =>
                  handleInputChange("autoPayoutEnabled", e.target.checked)
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {settings.autoPayoutEnabled && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Jadwal Pencairan
              </label>
              <select
                value={settings.payoutSchedule}
                onChange={(e) =>
                  handleInputChange(
                    "payoutSchedule",
                    e.target.value as "WEEKLY" | "MONTHLY"
                  )
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="WEEKLY">Mingguan</option>
                <option value="MONTHLY">Bulanan</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Tax Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 flex items-center">
            <FiUser className="mr-2 h-5 w-5" />
            Pengaturan Pajak
          </h3>
        </div>
        <div className="px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                NPWP (Opsional)
              </label>
              <input
                type="text"
                value={settings.taxSettings.npwp}
                onChange={(e) =>
                  handleInputChange("taxSettings.npwp", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="XX.XXX.XXX.X-XXX.XXX"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tarif Pajak (%)
              </label>
              <input
                type="number"
                value={settings.taxSettings.taxRate}
                onChange={(e) =>
                  handleInputChange(
                    "taxSettings.taxRate",
                    Number(e.target.value)
                  )
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                max="100"
                step="0.1"
              />
            </div>
          </div>
          <div className="bg-blue-50 p-4 rounded-md">
            <div className="flex">
              <FiAlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="ml-3">
                <p className="text-sm text-blue-700">
                  Jika NPWP tidak diisi, pajak akan dipotong sesuai ketentuan
                  berlaku. Konsultasikan dengan konsultan pajak untuk informasi
                  lebih lanjut.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
