/* eslint-disable @typescript-eslint/no-unused-vars */
// app/shipping-returns/page.tsx
"use client";

import { NextPage } from "next";
import Head from "next/head";
import {
  FiTruck,
  FiRotateCcw,
  FiPackage,
  FiMessageSquare,
  FiHelpCircle,
} from "react-icons/fi";
import LegalSidebarNav from "@/app/components/legal/LegalSidebarNav"; // Sesuaikan path

const ShippingReturnsPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Pengiriman & Pengembalian - Bekasin</title>
        <meta
          name="description"
          content="Informasi mengenai kebijakan pengiriman dan pengembalian barang di Bekasin."
        />
      </Head>

      <div className="bg-gray-50 min-h-screen py-10 sm:py-16 mt-14">
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center mb-10 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-800">
              Pengiriman & Pengembalian
            </h1>
            <p className="mt-3 text-md sm:text-lg text-gray-600 max-w-2xl mx-auto">
              Semua yang perlu Anda ketahui tentang bagaimana barang Anda
              dikirim dan apa yang harus dilakukan jika ada masalah.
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
              <h2 id="pengiriman">
                <FiTruck className="inline-block -mt-1 mr-2 text-blue-600" />
                Proses Pengiriman
              </h2>
              <p>
                Di Bekasin, proses pengiriman adalah tanggung jawab langsung
                dari Penjual. Kami memfasilitasi platform agar Pembeli dan
                Penjual dapat bertransaksi dengan lancar.
              </p>
              <ol>
                <li>
                  <strong>Konfirmasi Pesanan:</strong> Setelah Pembeli melakukan
                  checkout dan pembayaran (jika melalui sistem kami)
                  terverifikasi, Penjual akan menerima notifikasi pesanan baru
                  di dashboard mereka.
                </li>
                <li>
                  <strong>Waktu Pengemasan:</strong> Penjual diharapkan untuk
                  mengemas dan menyiapkan pesanan untuk dikirim dalam waktu{" "}
                  <strong>1-2 hari kerja</strong>. Pengemasan yang aman dan rapi
                  sangat disarankan untuk melindungi barang selama transit.
                </li>
                <li>
                  <strong>Input Nomor Resi:</strong> Setelah pesanan diserahkan
                  kepada kurir, Penjual **wajib** memasukkan nomor resi
                  (tracking number) yang valid ke dalam detail pesanan di
                  dashboard. Ini akan secara otomatis memberi tahu Pembeli bahwa
                  pesanan mereka telah dikirim.
                </li>
                <li>
                  <strong>Pelacakan:</strong> Pembeli dapat menggunakan nomor
                  resi yang diberikan untuk melacak status pengiriman langsung
                  melalui situs web kurir terkait.
                </li>
                <li>
                  <strong>Opsi COD (Cash on Delivery):</strong> Jika Penjual dan
                  Pembeli menyetujui metode COD, detail pertemuan dan pembayaran
                  diatur melalui komunikasi langsung (misalnya, fitur chat kami
                  atau kontak lain yang disepakati). Bekasin tidak bertanggung
                  jawab atas transaksi yang terjadi di luar platform.
                </li>
              </ol>

              <h2 id="pengembalian">
                <FiRotateCcw className="inline-block -mt-1 mr-2 text-green-600" />
                Kebijakan Pengembalian Barang (Returns)
              </h2>
              <p>
                Kami memahami bahwa terkadang barang yang diterima mungkin tidak
                sesuai harapan. Berikut adalah panduan umum untuk pengembalian
                barang di Bekasin:
              </p>
              <h3>Kondisi yang Memenuhi Syarat untuk Pengembalian:</h3>
              <ul>
                <li>
                  <strong>Barang Rusak:</strong> Barang diterima dalam kondisi
                  rusak yang tidak disebutkan dalam deskripsi produk.
                </li>
                <li>
                  <strong>Barang Tidak Sesuai Deskripsi (SNAD):</strong> Barang
                  yang diterima secara signifikan berbeda dari deskripsi dan
                  foto yang diberikan oleh Penjual (misalnya, merek salah,
                  ukuran sangat berbeda, fitur utama tidak berfungsi).
                </li>
                <li>
                  <strong>Barang Tidak Lengkap:</strong> Kelengkapan barang yang
                  diterima tidak sesuai dengan yang dijanjikan di deskripsi
                  (misalnya, charger tidak disertakan padahal disebutkan ada).
                </li>
                <li>
                  <strong>Barang Salah Kirim:</strong> Pembeli menerima item
                  yang sama sekali berbeda dari yang dipesan.
                </li>
              </ul>
              <h3>Kondisi yang Umumnya Tidak Memenuhi Syarat:</h3>
              <ul>
                <li>
                  <strong>Pembeli Berubah Pikiran:</strong> Pembeli tidak lagi
                  menginginkan barang setelah pembelian tanpa adanya kesalahan
                  dari pihak Penjual.
                </li>
                <li>
                  <strong>Kekurangan Minor yang Sesuai:</strong> Adanya goresan
                  atau tanda pemakaian wajar yang sudah dijelaskan atau terlihat
                  di foto produk.
                </li>
                <li>
                  <strong>Masalah Ukuran/Kecocokan (Fashion):</strong> Jika
                  Penjual sudah memberikan detail ukuran yang akurat.
                </li>
              </ul>

              <h2 id="proses-pengembalian">
                <FiHelpCircle className="inline-block -mt-1 mr-2 text-orange-600" />
                Langkah-langkah Proses Pengembalian
              </h2>
              <ol>
                <li>
                  <strong>Hubungi Penjual:</strong> Langkah pertama adalah
                  selalu menghubungi Penjual melalui platform kami dalam waktu
                  **2x24 jam** setelah barang diterima. Jelaskan masalahnya
                  dengan sopan dan sertakan bukti foto atau video yang jelas.
                </li>
                <li>
                  <strong>Diskusi & Solusi:</strong> Penjual dan Pembeli
                  diharapkan dapat berdiskusi untuk mencari solusi, yang bisa
                  berupa pengembalian dana penuh (refund), pengembalian sebagian
                  (partial refund), atau penukaran barang (jika memungkinkan).
                </li>
                <li>
                  <strong>Libatkan Bekasin (Mediasi):</strong> Jika tidak ada
                  kesepakatan yang tercapai setelah 2 hari, Pembeli dapat
                  mengklik tombol &quot;Minta Bantuan Bekasin&quot; di halaman
                  detail pesanan. Tim kami akan meninjau kasus dan bukti dari
                  kedua belah pihak untuk membantu mediasi.
                </li>
                <li>
                  <strong>Pengiriman Barang Kembali:</strong> Jika pengembalian
                  disetujui, Pembeli bertanggung jawab untuk mengirimkan barang
                  kembali ke Penjual. Masalah biaya pengiriman kembali biasanya
                  dinegosiasikan antara kedua belah pihak.
                </li>
                <li>
                  <strong>Proses Refund:</strong> Setelah Penjual mengkonfirmasi
                  telah menerima barang kembali dalam kondisi yang sesuai,
                  proses pengembalian dana akan dimulai.
                </li>
              </ol>

              <div className="mt-10 p-6 bg-blue-50 border-l-4 border-blue-400 rounded-lg text-center not-prose">
                <h3 className="font-semibold text-gray-800">
                  Punya Pertanyaan Lain?
                </h3>
                <p className="text-gray-600 mt-2">
                  Jika Anda memiliki pertanyaan lebih lanjut mengenai pengiriman
                  atau pengembalian, jangan ragu untuk menghubungi kami.
                </p>
                <a
                  href="/contact"
                  className="mt-4 inline-block px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow"
                >
                  Hubungi Support
                </a>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default ShippingReturnsPage;
