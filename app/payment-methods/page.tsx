/* eslint-disable @typescript-eslint/no-unused-vars */
// app/payment-methods/page.tsx
"use client";

import { NextPage } from "next";
import Head from "next/head";
import {
  FiCreditCard,
  FiShield,
  FiPlusCircle,
  FiAlertCircle,
} from "react-icons/fi";
import Image from "next/image";
import LegalSidebarNav from "@/app/components/legal/LegalSidebarNav"; // Sesuaikan path

const PaymentMethodsPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Metode Pembayaran - Bekasin</title>
        <meta
          name="description"
          content="Informasi mengenai metode pembayaran yang diterima di platform Bekasin."
        />
      </Head>

      <div className="bg-gray-50 min-h-screen py-10 sm:py-16 mt-14">
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center mb-10 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-800">
              Metode Pembayaran
            </h1>
            <p className="mt-3 text-md sm:text-lg text-gray-600 max-w-2xl mx-auto">
              Pilih cara pembayaran yang paling nyaman dan aman untuk Anda.
            </p>
          </header>

          <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
            {/* Sidebar Navigasi (Kiri di Desktop) */}
            <aside className="md:w-64 lg:w-72 flex-shrink-0">
              <div className="sticky top-24">
                <LegalSidebarNav />
              </div>
            </aside>

            {/* Konten Utama */}
            <main className="md:flex-grow bg-white p-6 sm:p-8 lg:p-10 rounded-xl shadow-xl border border-gray-200 prose prose-sm sm:prose-base max-w-none">
              <div className="p-4 mb-6 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg not-prose">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <FiShield
                      className="h-5 w-5 text-blue-500"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-blue-700">
                      <strong>Keamanan Anda adalah Prioritas Kami.</strong>{" "}
                      Semua transaksi online diproses melalui payment gateway
                      terpercaya yang telah terenkripsi untuk melindungi
                      informasi Anda.
                    </p>
                  </div>
                </div>
              </div>

              <h2 id="metode-tersedia">Metode Pembayaran yang Tersedia</h2>
              <p>
                Kami terus berupaya untuk menyediakan berbagai pilihan
                pembayaran yang mudah dan aman. Saat ini, Bekasin mendukung
                metode pembayaran berikut:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 not-prose my-8">
                {/* Opsi 1: Virtual Account */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Transfer Bank (Virtual Account)
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Bayar dengan mudah melalui transfer ke Virtual Account (VA)
                    dari berbagai bank besar di Indonesia. Kode pembayaran unik
                    akan dihasilkan untuk setiap transaksi.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Image
                      src="/img/payments/bca.svg"
                      alt="BCA"
                      width={60}
                      height={20}
                      className="object-contain"
                    />
                    <Image
                      src="/img/payments/mandiri.svg"
                      alt="Mandiri"
                      width={70}
                      height={20}
                      className="object-contain"
                    />
                    <Image
                      src="/img/payments/bni.svg"
                      alt="BNI"
                      width={50}
                      height={20}
                      className="object-contain"
                    />
                    <Image
                      src="/img/payments/bri.svg"
                      alt="BRI"
                      width={60}
                      height={20}
                      className="object-contain"
                    />
                    <span className="text-xs text-gray-500 self-center">
                      + Bank Lainnya
                    </span>
                  </div>
                </div>

                {/* Opsi 2: E-Wallet */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">
                    E-Wallet (Dompet Digital)
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Lakukan pembayaran cepat dan praktis menggunakan saldo dari
                    dompet digital favorit Anda melalui QRIS atau integrasi
                    langsung.
                  </p>
                  <div className="flex flex-wrap gap-3 items-center">
                    <Image
                      src="/img/payments/gopay.svg"
                      alt="Gopay"
                      width={70}
                      height={25}
                      className="object-contain"
                    />
                    <Image
                      src="/img/payments/ovo.svg"
                      alt="OVO"
                      width={50}
                      height={25}
                      className="object-contain"
                    />
                    <Image
                      src="/img/payments/dana.svg"
                      alt="Dana"
                      width={70}
                      height={25}
                      className="object-contain"
                    />
                    <Image
                      src="/img/payments/shopeepay.png"
                      alt="ShopeePay"
                      width={80}
                      height={25}
                      className="object-contain"
                    />
                  </div>
                </div>

                {/* Opsi 3: Convenience Store (Segera Hadir) */}
                <div className="border border-gray-200 rounded-lg p-4 opacity-60">
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Gerai Ritel (Segera Hadir)
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Segera hadir! Anda akan dapat melakukan pembayaran tunai
                    melalui gerai ritel terdekat seperti Indomaret atau
                    Alfamart.
                  </p>
                  <div className="flex flex-wrap gap-3 items-center">
                    <Image
                      src="/img/payments/indomaret.svg"
                      alt="Indomaret"
                      width={80}
                      height={25}
                      className="object-contain"
                    />
                    <Image
                      src="/img/payments/alfamaret.svg"
                      alt="Alfamart"
                      width={80}
                      height={25}
                      className="object-contain"
                    />
                  </div>
                </div>

                {/* Opsi 4: Kartu Kredit/Debit (Segera Hadir) */}
                <div className="border border-gray-200 rounded-lg p-4 opacity-60">
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Kartu Kredit / Debit (Segera Hadir)
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Kami sedang berupaya untuk mendukung pembayaran menggunakan
                    kartu kredit dan debit berlogo Visa atau Mastercard.
                  </p>
                  <div className="flex flex-wrap gap-3 items-center">
                    <Image
                      src="/img/visa-classic.svg"
                      alt="Visa"
                      width={50}
                      height={25}
                      className="object-contain"
                    />
                    <Image
                      src="/img/mastercard.png"
                      alt="Mastercard"
                      width={60}
                      height={25}
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>

              <h2 id="proses-pembayaran">
                Bagaimana Proses Pembayaran Bekerja?
              </h2>
              <ol>
                <li>
                  <strong>Checkout:</strong> Pilih item yang ingin Anda beli
                  dari keranjang dan lanjutkan ke halaman checkout.
                </li>
                <li>
                  <strong>Pilih Metode Pembayaran:</strong> Di halaman checkout,
                  pilih salah satu metode pembayaran yang tersedia.
                </li>
                <li>
                  <strong>Instruksi Pembayaran:</strong> Ikuti instruksi yang
                  muncul di layar. Jika Anda memilih transfer VA, Anda akan
                  mendapatkan nomor rekening virtual unik. Jika memilih
                  E-Wallet, Anda akan diarahkan untuk memindai QRIS atau ke
                  aplikasi dompet digital Anda.
                </li>
                <li>
                  <strong>Konfirmasi Otomatis:</strong> Setelah pembayaran
                  berhasil, sistem kami akan secara otomatis memverifikasi dan
                  mengkonfirmasi pesanan Anda. Penjual akan segera diberitahu
                  untuk menyiapkan barang Anda.
                </li>
              </ol>

              <h2 id="rekening-bersama">Sistem Rekening Bersama (Escrow)</h2>
              <p>
                Untuk melindungi Pembeli dan Penjual, Bekasin menggunakan sistem
                Rekening Bersama (Escrow). Artinya, dana yang Anda bayarkan
                tidak akan langsung diteruskan ke Penjual. Dana akan kami tahan
                dengan aman hingga Anda mengkonfirmasi bahwa barang telah
                diterima sesuai dengan deskripsi. Setelah konfirmasi Anda,
                barulah dana akan kami lepaskan ke Penjual.
              </p>

              <div className="mt-10 p-6 bg-teal-50 border-l-4 border-teal-400 rounded-r-lg not-prose">
                <p className="text-sm text-teal-800">
                  <strong>Catatan untuk Penjual:</strong> Dana dari penjualan
                  Anda akan masuk ke Saldo Penjual setelah pesanan selesai. Anda
                  dapat mengajukan pencairan dana (payout) dari Saldo Penjual ke
                  rekening bank Anda melalui Dashboard Penjual.
                </p>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default PaymentMethodsPage;
