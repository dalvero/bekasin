// app/mystore/orders/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  FiSettings,
  FiDownload,
  FiCreditCard,
  FiDollarSign,
  FiCalendar,
  FiAlertCircle,
  FiArrowRight,
  FiMenu,
} from "react-icons/fi";
import { showToast } from "@/app/components/CustomToast";

interface PayoutSummary {
  availableBalance: number;
  pendingBalance: number;
  totalEarnings: number;
  lastPayout?: {
    amount: number;
    date: string;
  };
}

interface TransactionHistory {
  id: string;
  type: "ORDER_PAYMENT" | "WITHDRAWAL" | "REFUND";
  amount: number;
  status: "COMPLETED" | "PENDING" | "FAILED";
  description: string;
  createdAt: string;
}

export default function PayoutsPage() {
  const { data: session, status } = useSession();
  const [summary, setSummary] = useState<PayoutSummary | null>(null);
  const [transactions, setTransactions] = useState<TransactionHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPayoutData = async () => {
      if (status !== "authenticated") return;

      try {
        const [summaryRes, transactionsRes] = await Promise.all([
          fetch("/api/mystore/payouts/summary"),
          fetch("/api/mystore/payouts/transactions"),
        ]);

        if (!summaryRes.ok || !transactionsRes.ok) {
          throw new Error("Failed to fetch payout data");
        }

        const summaryData = await summaryRes.json();
        const transactionsData = await transactionsRes.json();

        setSummary(summaryData);
        setTransactions(transactionsData.transactions);
      } catch (err) {
        setError("Gagal memuat data pendapatan");
        console.error("Error fetching payout data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayoutData();
  }, [status]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (status === "unauthenticated") {
    return (
      <div className="text-center py-12 px-4">
        <FiAlertCircle className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">
          Akses Terbatas
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Anda harus login sebagai penjual untuk mengakses halaman ini.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="animate-pulse px-4 sm:px-6 lg:px-8">
        <div className="h-32 bg-gray-200 rounded-lg mb-6"></div>
        <div className="space-y-4">
          <div className="h-20 bg-gray-200 rounded-lg"></div>
          <div className="h-20 bg-gray-200 rounded-lg"></div>
          <div className="h-20 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-2 sm:px-2 lg:px-3">
      {/* Header dengan Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h1 className="text-lg sm:text-xl font-bold text-gray-900">
          Pendapatan
        </h1>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Link
            href="/mystore/payouts/settings"
            className="inline-flex items-center justify-center px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <FiSettings className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Pengaturan Pencairan</span>
            <span className="sm:hidden">Pengaturan</span>
          </Link>
          <button
            type="button"
            onClick={() =>
              showToast("Fitur unduh laporan segera hadir.")
            }
            className="inline-flex items-center justify-center px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <FiDownload className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Unduh Laporan</span>
            <span className="sm:hidden">Laporan</span>
          </button>
        </div>
      </div>

      {/* Kartu Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiDollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-600">
                Saldo Tersedia
              </p>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
                {formatCurrency(summary?.availableBalance || 0)}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              showToast(
                "Fitur pencairan otomatis segera hadir. Saldo dihitung dari pesanan selesai."
              )
            }
            className="mt-4 w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700"
          >
            Cairkan Dana
          </button>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FiCreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-600">
                Saldo Tertahan
              </p>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
                {formatCurrency(summary?.pendingBalance || 0)}
              </h3>
            </div>
          </div>
          <div className="mt-4 text-xs sm:text-sm text-gray-500">
            Dana akan tersedia dalam 1-3 hari kerja
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiCalendar className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-600">
                Total Pendapatan
              </p>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
                {formatCurrency(summary?.totalEarnings || 0)}
              </h3>
            </div>
          </div>
          {summary?.lastPayout && (
            <div className="mt-4 text-xs sm:text-sm text-gray-500">
              Pencairan terakhir: {formatCurrency(summary.lastPayout.amount)}{" "}
              pada{" "}
              {new Date(summary.lastPayout.date).toLocaleDateString("id-ID")}
            </div>
          )}
        </div>
      </div>

      {/* Riwayat Transaksi */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200">
        <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-gray-200">
          <h3 className="text-base sm:text-lg font-medium leading-6 text-gray-900">
            Riwayat Transaksi
          </h3>
        </div>

        {/* Tampilan Mobile - Layout Kartu */}
        <div className="block sm:hidden">
          {transactions.length === 0 ? (
            <div className="px-4 py-12 text-center text-gray-500">
              Belum ada transaksi
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="px-4 py-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {transaction.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(transaction.createdAt).toLocaleDateString(
                          "id-ID",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </p>
                    </div>
                    <div className="ml-4 flex-shrink-0 text-right">
                      <span
                        className={`text-sm font-medium ${
                          transaction.type === "WITHDRAWAL"
                            ? "text-red-600"
                            : "text-green-600"
                        }`}
                      >
                        {transaction.type === "WITHDRAWAL" ? "-" : "+"}
                        {formatCurrency(Math.abs(transaction.amount))}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                      {transaction.type === "ORDER_PAYMENT"
                        ? "Pembayaran Order"
                        : transaction.type === "WITHDRAWAL"
                          ? "Pencairan Dana"
                          : "Refund"}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        transaction.status === "COMPLETED"
                          ? "bg-green-100 text-green-800"
                          : transaction.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {transaction.status === "COMPLETED"
                        ? "Selesai"
                        : transaction.status === "PENDING"
                          ? "Diproses"
                          : "Gagal"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tampilan Desktop - Layout Tabel */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tanggal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Deskripsi
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipe
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Jumlah
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    Belum ada transaksi
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(transaction.createdAt).toLocaleDateString(
                        "id-ID",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {transaction.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {transaction.type === "ORDER_PAYMENT"
                        ? "Pembayaran Order"
                        : transaction.type === "WITHDRAWAL"
                          ? "Pencairan Dana"
                          : "Refund"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          transaction.status === "COMPLETED"
                            ? "bg-green-100 text-green-800"
                            : transaction.status === "PENDING"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {transaction.status === "COMPLETED"
                          ? "Selesai"
                          : transaction.status === "PENDING"
                            ? "Diproses"
                            : "Gagal"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium">
                      <span
                        className={
                          transaction.type === "WITHDRAWAL"
                            ? "text-red-600"
                            : "text-green-600"
                        }
                      >
                        {transaction.type === "WITHDRAWAL" ? "-" : "+"}
                        {formatCurrency(Math.abs(transaction.amount))}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
