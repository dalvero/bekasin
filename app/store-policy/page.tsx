// app/store-policy/page.tsx
"use client";

import { NextPage } from "next";
import Head from "next/head";
import {
  FiFileText,
  FiXCircle,
  FiPackage,
  FiRotateCcw,
  FiMessageSquare,
} from "react-icons/fi";
import LegalSidebarNav from "@/app/components/legal/LegalSidebarNav"; // Sesuaikan path

const StorePolicyPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Kebijakan Penjual - Bekasin</title>
        <meta
          name="description"
          content="Pahami aturan dan kebijakan untuk menjadi penjual di platform Bekasin."
        />
      </Head>

      <div className="bg-gray-50 min-h-screen py-10 sm:py-16 mt-14">
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center mb-10 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-800">
              Kebijakan Penjual
            </h1>
            <p className="mt-3 text-md sm:text-lg text-gray-600 max-w-2xl mx-auto">
              Panduan untuk menciptakan pengalaman jual beli yang adil,
              transparan, dan terpercaya di Bekasin.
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
              <p className="lead text-gray-700">
                Menjadi penjual di Bekasin berarti Anda adalah bagian penting
                dari komunitas ekonomi sirkular kami. Untuk menjaga kepercayaan
                dan keamanan platform, semua penjual diwajibkan untuk mematuhi
                kebijakan berikut. Pelanggaran terhadap kebijakan ini dapat
                mengakibatkan penangguhan atau penghapusan akun.
              </p>

              <h2 id="kualitas-produk">
                <FiFileText className="inline-block -mt-1 mr-2 text-teal-600" />
                Kualitas dan Deskripsi Produk
              </h2>
              <ol>
                <li>
                  <strong>Kejujuran adalah Kunci:</strong> Penjual wajib
                  memberikan deskripsi produk yang akurat, jujur, dan tidak
                  menyesatkan. Ini termasuk menyebutkan kondisi barang (sesuai
                  kategori yang tersedia), merek (jika diketahui), ukuran, dan
                  detail relevan lainnya.
                </li>
                <li>
                  <strong>Dokumentasi Visual yang Jelas:</strong> Unggah foto
                  asli dari produk yang dijual. Foto harus jelas, terang, dan
                  menunjukkan kondisi barang dari berbagai sudut. Jangan gunakan
                  foto dari internet atau foto stok.
                </li>
                <li>
                  <strong>Sebutkan Kekurangan (Minus):</strong> Jika barang
                  memiliki cacat, goresan, noda, atau kerusakan fungsional, hal
                  tersebut **wajib** disebutkan dengan jelas di deskripsi dan
                  jika memungkinkan, ditunjukkan dalam foto. Transparansi
                  membangun kepercayaan.
                </li>
              </ol>

              <h2 id="barang-dilarang">
                <FiXCircle className="inline-block -mt-1 mr-2 text-red-600" />
                Barang yang Dilarang
              </h2>
              <p>
                Penjual dilarang keras untuk mendaftarkan atau menjual
                barang-barang berikut di Bekasin:
              </p>
              <ul>
                <li>
                  Barang ilegal, termasuk narkotika, obat-obatan terlarang, dan
                  senjata api ilegal.
                </li>
                <li>
                  Barang curian atau yang diperoleh dengan cara melanggar hukum.
                </li>
                <li>Produk palsu atau bajakan (replika, KW).</li>
                <li>Hewan hidup atau bagian tubuh hewan yang dilindungi.</li>
                <li>Bahan berbahaya, mudah terbakar, atau beracun.</li>
                <li>Konten pornografi atau materi dewasa lainnya.</li>
                <li>
                  Makanan dan minuman, kecuali disegel dan belum kedaluwarsa
                  (sesuai kebijakan khusus jika ada).
                </li>
              </ul>
              <p>
                Daftar ini dapat diperbarui dari waktu ke waktu. Bekasin berhak
                menghapus listing produk yang dianggap tidak sesuai tanpa
                pemberitahuan sebelumnya.
              </p>

              <h2 id="pengiriman">
                <FiPackage className="inline-block -mt-1 mr-2 text-blue-600" />
                Pengemasan dan Pengiriman
              </h2>
              <ol>
                <li>
                  <strong>Pengemasan Aman:</strong> Penjual bertanggung jawab
                  untuk mengemas barang dengan aman dan layak untuk memastikan
                  barang sampai ke pembeli dalam kondisi yang sama seperti yang
                  dideskripsikan.
                </li>
                <li>
                  <strong>Waktu Proses:</strong> Penjual diharapkan untuk
                  memproses dan mengirimkan pesanan dalam jangka waktu yang
                  wajar (misalnya, 1-2 hari kerja setelah pesanan dikonfirmasi).
                </li>
                <li>
                  <strong>Nomor Resi:</strong> Penjual wajib memasukkan nomor
                  resi pengiriman yang valid ke dalam sistem setelah barang
                  dikirim. Ini penting untuk pelacakan oleh pembeli dan sebagai
                  bukti pengiriman.
                </li>
              </ol>

              <h2 id="komunikasi">
                <FiMessageSquare className="inline-block -mt-1 mr-2 text-purple-600" />
                Komunikasi dan Layanan
              </h2>
              <ol>
                <li>
                  <strong>Responsif:</strong> Jawab pertanyaan dari calon
                  pembeli dengan cepat, sopan, dan informatif.
                </li>
                <li>
                  <strong>Profesionalisme:</strong> Jaga komunikasi yang
                  profesional dan hindari bahasa yang kasar atau mengancam.
                </li>
                <li>
                  <strong>Penyelesaian Masalah:</strong> Jika terjadi masalah
                  dengan pesanan (misalnya, barang rusak saat pengiriman atau
                  tidak sesuai deskripsi), penjual diharapkan bersikap
                  kooperatif untuk mencari solusi terbaik bersama pembeli.
                  Bekasin dapat membantu mediasi jika diperlukan.
                </li>
              </ol>

              <h2 id="pengembalian">
                <FiRotateCcw className="inline-block -mt-1 mr-2 text-orange-600" />
                Kebijakan Pengembalian (Return Policy)
              </h2>
              <p>
                Karena sifat barang bekas, kebijakan pengembalian dapat
                bervariasi. Namun, sebagai standar minimum di Bekasin:
              </p>
              <ul>
                <li>
                  Jika barang yang diterima pembeli **secara signifikan tidak
                  sesuai dengan deskripsi** (misalnya, rusak parah padahal
                  dideskripsikan mulus, atau barang yang dikirim salah), pembeli
                  berhak mengajukan pengembalian.
                </li>
                <li>
                  Penjual diharapkan untuk bekerja sama dalam proses
                  pengembalian ini. Biaya pengiriman kembali dapat menjadi
                  subjek diskusi antara pembeli dan penjual.
                </li>
                <li>
                  Ketidakcocokan kecil (misalnya, warna sedikit berbeda karena
                  pencahayaan foto) atau jika pembeli berubah pikiran (tanpa ada
                  kesalahan dari penjual) umumnya tidak menjadi dasar untuk
                  pengembalian wajib, kecuali penjual secara eksplisit
                  menawarkan kebijakan tersebut.
                </li>
              </ul>

              <div className="mt-10 p-6 bg-gray-50 rounded-lg text-center not-prose">
                <h3 className="font-semibold text-gray-800">
                  Terima Kasih Telah Menjadi Penjual Hebat!
                </h3>
                <p className="text-gray-600 mt-2">
                  Dengan mematuhi kebijakan ini, Anda membantu membangun Bekasin
                  menjadi platform yang aman dan menyenangkan bagi semua orang.
                </p>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default StorePolicyPage;
