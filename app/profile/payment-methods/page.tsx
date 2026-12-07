// app/profile/payment-methods/page.tsx
"use client";

import React, { useState } from "react";
import {
  FiCreditCard,
  FiTrash2,
  FiPlusCircle,
  FiAlertTriangle,
} from "react-icons/fi";
import Image from "next/image";
import { toast } from "react-hot-toast";

interface PaymentMethod {
  id: string;
  type: "Credit Card" | "E-Wallet";
  providerLogo?: string;
  details: string;
  expiry?: string;
  isDefault?: boolean;
}

const initialPaymentMethods: PaymentMethod[] = [
  {
    id: "pm1",
    type: "Credit Card",
    providerLogo: "/img/visa-classic.svg",
    details: "Visa Classic Berakhir **** 1234",
    expiry: "12/25",
    isDefault: true,
  },
  {
    id: "pm2",
    type: "Credit Card",
    providerLogo: "/img/mastercard.png",
    details: "Mastercard Gold Berakhir **** 5678",
    expiry: "06/24",
  },
  {
    id: "pm3",
    type: "E-Wallet",
    providerLogo: "/img/gopay.png",
    details: "GoPay (081234567890)",
  },
];

export default function PaymentMethodsPage() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(
    initialPaymentMethods
  );

  const handleRemoveMethod = (id: string) => {
    if (
      window.confirm("Apakah Anda yakin ingin menghapus metode pembayaran ini?")
    ) {
      setPaymentMethods((prev) => prev.filter((pm) => pm.id !== id));
      toast.success("Metode pembayaran dihapus.");
    }
  };

  const handleSetDefault = (id: string) => {
    setPaymentMethods((prev) =>
      prev.map((pm) => ({ ...pm, isDefault: pm.id === id }))
    );
    toast.success("Metode pembayaran utama diperbarui.");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div>
          <h1 className="text-lg font-bold text-gray-800 flex items-center">
            <FiCreditCard className="mr-2 text-teal-600 w-4 h-4" />
            Metode Pembayaran
          </h1>
          <p className="text-xs text-gray-500">
            Atur metode pembayaran tersimpan Anda
          </p>
        </div>
        <button
          type="button"
          title="Penambahan metode pembayaran dilakukan saat proses checkout."
          disabled
          className="inline-flex items-center gap-1.5 bg-gray-300 text-gray-600 font-medium py-1.5 px-3 rounded-lg cursor-not-allowed text-xs sm:text-sm"
        >
          <FiPlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Tambah Baru (Saat Checkout)</span>
          <span className="sm:hidden">Tambah</span>
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-2.5">
        <FiAlertTriangle
          className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0"
          aria-hidden="true"
        />
        <p className="text-xs text-amber-800 leading-relaxed">
          Untuk keamanan Anda, penambahan metode pembayaran baru dilakukan
          melalui halaman checkout saat bertransaksi.
        </p>
      </div>

      {paymentMethods.length === 0 ? (
        <div className="text-center py-10 rounded-lg border border-dashed border-gray-200">
          <FiCreditCard className="mx-auto h-9 w-9 text-gray-300" />
          <p className="mt-2 text-xs sm:text-sm text-gray-500">
            Anda belum memiliki metode pembayaran tersimpan.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className={`bg-white p-3.5 rounded-lg border ${
                method.isDefault
                  ? "border-teal-500 bg-teal-50/20"
                  : "border-gray-200"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {method.providerLogo && (
                    <div className="w-10 h-6 relative flex-shrink-0">
                      <Image
                        src={method.providerLogo}
                        alt={method.type}
                        fill
                        sizes="40px"
                        className="object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">
                        {method.details}
                      </p>
                      {method.isDefault && (
                        <span className="text-[11px] bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                          Utama
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {method.type}
                      {method.expiry && ` · Kedaluwarsa ${method.expiry}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {!method.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(method.id)}
                      className="cursor-pointer text-xs text-teal-600 hover:text-teal-800 px-2 py-1 rounded-md hover:bg-teal-50 font-medium"
                      title="Jadikan Utama"
                    >
                      Jadikan Utama
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveMethod(method.id)}
                    className="cursor-pointer text-red-500 hover:text-red-700 p-1.5 rounded-md hover:bg-red-50"
                    title="Hapus Metode"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
