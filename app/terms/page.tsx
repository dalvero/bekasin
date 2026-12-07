/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Info,
  FileText,
  ShieldCheck,
  AlertCircle,
  ShieldAlert,
  Gavel,
  HelpCircle,
  ChevronDown,
  Shield,
  Cookie,
  MessageSquare,
} from "lucide-react";

// KOMPONEN: Kotak untuk link ke halaman legal lainnya
const LegalLinksBox = () => {
  const legalLinks = [
    {
      href: "/privacy",
      label: "Kebijakan Privasi",
      icon: <Shield size={18} className="text-blue-500" />,
    },
    {
      href: "/cookies",
      label: "Kebijakan Cookie",
      icon: <Cookie size={18} className="text-yellow-600" />,
    },
    {
      href: "/about",
      label: "Tentang Kami",
      icon: <Info size={18} className="text-gray-500" />,
    },
    {
      href: "/contact",
      label: "Kontak",
      icon: <MessageSquare size={18} className="text-green-500" />,
    },
  ];

  return (
    <aside className="lg:w-165 lg:sticky top-24 self-start bg-white p-0 rounded-lg shadow-md border border-gray-200">
      <ul className="space-y-0">
        {legalLinks.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="flex border-b border-gray-300 items-center gap-3 px-4 py-3 rounded-[2px] text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900"
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
};

// KOMPONEN: Dropdown/Accordion untuk setiap section
const AccordionSection = ({
  id,
  number,
  title,
  isOpen,
  onToggle,
  children,
}: {
  id: string;
  number: string;
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) => {
  return (
    <div id={id} className="border-b border-gray-200 last:border-b-0 py-4">
      <button
        onClick={onToggle}
        className="w-full flex justify-between items-center text-left group"
        aria-expanded={isOpen}
      >
        <h2 className="flex items-center text-gray-800 text-[16px] font-semibold">
          <span className="bg-gray-100 text-gray-600 w-8 h-8 inline-flex items-center justify-center rounded-full mr-4 text-md font-medium">
            {number}
          </span>
          {title}
        </h2>
        <ChevronDown
          className={`w-6 h-6 text-gray-500 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial="collapsed"
            animate="open"
            exit="collapsed"
            variants={{
              open: { opacity: 1, height: "auto", marginTop: "24px" },
              collapsed: { opacity: 0, height: 0, marginTop: "0px" },
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TermsPage = () => {
  const [lastUpdated, setLastUpdated] = useState("");
  const [openSection, setOpenSection] = useState<string | null>("definisi");

  useEffect(() => {
    setLastUpdated(
      new Date().toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  const handleToggle = (id: string) => {
    setOpenSection(openSection === id ? null : id);
  };

  return (
    <>
      <Head>
        <title>
          Syarat & Ketentuan | Bekasin - Platform Jual Beli Barang Bekas
          Terpercaya
        </title>
        <meta
          name="description"
          content="Syarat dan ketentuan penggunaan platform Bekasin. Pelajari kebijakan, hak, dan kewajiban pengguna saat menggunakan layanan jual beli barang bekas kami."
        />
      </Head>

      <div className="bg-white min-h-screen py-12 sm:py-16 mt-14">
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.header
            className="text-center mb-4 sm:mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-block p-2 bg-blue-100 rounded-lg mb-4">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-800 mb-4">
              Syarat & Ketentuan Penggunaan
            </h1>
            <div className="flex items-center justify-center space-x-2">
              <p className="text-md sm:text-lg text-gray-600">
                Terakhir diperbarui:{" "}
                <span className="font-medium">{lastUpdated}</span>
              </p>
              <div className="h-4 w-px bg-gray-300"></div>
              <span className="text-blue-600 flex items-center">
                <Info className="w-4 h-4 mr-1" />
                Berlaku untuk semua pengguna
              </span>
            </div>
            <motion.div
              className="mt-3 max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <ShieldCheck className="h-6 w-6 text-green-500" />
                </div>
                <div className="ml-3 text-left">
                  <h3 className="font-medium text-gray-800">
                    Ringkasan Ketentuan
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Dokumen ini mengatur hak dan kewajiban Anda sebagai pengguna
                    platform Bekasin. Dengan menggunakan layanan kami, Anda
                    menyetujui semua ketentuan yang tertera pada halaman ini.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.header>

          <div className="flex flex-col lg:flex-row gap-4 lg:gap-4">
            <LegalLinksBox />

            <main className="lg:flex-grow bg-white p-5 sm:p-8 rounded-xl shadow-lg border border-gray-200">
              <section id="pendahuluan" className="mb-10">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-md">
                  <p className="text-gray-700 leading-relaxed prose prose-sm sm:prose-base lg:prose-lg max-w-none">
                    Selamat datang di Bekasin! Sebelum Anda menggunakan platform
                    kami, mohon untuk membaca, memahami, dan menyetujui Syarat
                    dan Ketentuan Penggunaan ini dengan saksama. Dengan
                    mengakses atau menggunakan layanan Bekasin, Anda dianggap
                    telah setuju untuk terikat oleh Ketentuan ini. Jika Anda
                    tidak setuju dengan bagian mana pun dari Ketentuan ini, Anda
                    tidak diperkenankan menggunakan Layanan kami.
                  </p>
                </div>
              </section>

              <div className="space-y-2">
                <AccordionSection
                  id="definisi"
                  number="1"
                  title="DEFINISI"
                  isOpen={openSection === "definisi"}
                  onToggle={() => handleToggle("definisi")}
                >
                  <p>
                    Dalam Ketentuan ini, istilah-istilah berikut memiliki arti
                    sebagai berikut:
                  </p>
                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-800 mb-2">
                        "Bekasin", "Kami", "Platform"
                      </h4>
                      <p className="text-gray-700">
                        Merujuk pada layanan e-commerce barang bekas yang
                        disediakan melalui situs web dan aplikasi Bekasin
                        beserta seluruh fiturnya.
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-800 mb-2">
                        "Pengguna", "Anda"
                      </h4>
                      <p className="text-gray-700">
                        Merujuk pada setiap individu atau entitas yang mengakses
                        atau menggunakan Layanan Bekasin, baik sebagai pembeli,
                        penjual, maupun pengunjung.
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-800 mb-2">
                        "Penjual"
                      </h4>
                      <p className="text-gray-700">
                        Pengguna yang mendaftarkan diri dan disetujui untuk
                        menjual barang bekas di Platform, termasuk perorangan
                        maupun badan usaha.
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-800 mb-2">
                        "Pembeli"
                      </h4>
                      <p className="text-gray-700">
                        Pengguna yang melakukan pembelian barang bekas melalui
                        Platform dan menggunakan fitur transaksi yang
                        disediakan.
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-800 mb-2">
                        "Konten"
                      </h4>
                      <p className="text-gray-700">
                        Merujuk pada semua informasi, teks, gambar, video,
                        audio, ulasan, komentar atau materi lain yang diunggah,
                        ditampilkan, atau dikirimkan melalui Layanan.
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-800 mb-2">
                        "Barang Bekas"
                      </h4>
                      <p className="text-gray-700">
                        Produk atau item yang sebelumnya telah dimiliki atau
                        digunakan dan dijual kembali melalui Platform dalam
                        berbagai kondisi dan kategori.
                      </p>
                    </div>
                  </div>
                </AccordionSection>

                <AccordionSection
                  id="akun-pengguna"
                  number="2"
                  title="AKUN PENGGUNA"
                  isOpen={openSection === "akun-pengguna"}
                  onToggle={() => handleToggle("akun-pengguna")}
                >
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    2.1. Pendaftaran Akun
                  </h3>
                  <p>
                    Untuk menggunakan sebagian besar fitur Layanan, Anda
                    diwajibkan untuk membuat akun. Pendaftaran akun dapat
                    dilakukan dengan mengisi data diri yang diminta atau
                    menggunakan akun media sosial yang terhubung. Anda
                    bertanggung jawab untuk menjaga kerahasiaan informasi akun
                    Anda, termasuk kata sandi, dan untuk semua aktivitas yang
                    terjadi di bawah akun Anda.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    2.2. Akurasi Informasi
                  </h3>
                  <p>
                    Anda setuju untuk memberikan informasi yang akurat, terkini,
                    dan lengkap selama proses pendaftaran dan untuk memperbarui
                    informasi tersebut agar tetap akurat, terkini, dan lengkap.
                    Pemberian informasi palsu atau tidak valid dapat
                    mengakibatkan penolakan pendaftaran atau penangguhan akun.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    2.3. Verifikasi Akun
                  </h3>
                  <p>
                    Bekasin mungkin meminta verifikasi tambahan terhadap akun
                    Anda, seperti verifikasi nomor telepon, email, atau dokumen
                    identitas untuk mengakses fitur tertentu, terutama bagi
                    Penjual. Proses verifikasi ini bertujuan untuk meningkatkan
                    keamanan dan kepercayaan dalam ekosistem Platform.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    2.4. Penangguhan dan Penghentian Akun
                  </h3>
                  <p>
                    Bekasin berhak untuk menangguhkan atau menghentikan akun
                    Anda jika:
                  </p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>
                      Informasi yang diberikan terbukti tidak akurat, tidak
                      terkini, atau tidak lengkap
                    </li>
                    <li>
                      Akun Anda terlibat dalam aktivitas yang melanggar
                      Ketentuan ini
                    </li>
                    <li>
                      Ditemukan aktivitas mencurigakan atau tidak wajar pada
                      akun Anda
                    </li>
                    <li>
                      Terdapat permintaan dari pihak berwenang terkait akun Anda
                    </li>
                    <li>
                      Anda tidak mengakses akun dalam jangka waktu tertentu
                      (akun tidak aktif)
                    </li>
                  </ul>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    2.5. Satu Pengguna, Satu Akun
                  </h3>
                  <p>
                    Setiap pengguna hanya diperbolehkan memiliki dan
                    mengoperasikan satu akun di Platform. Pembuatan atau
                    penggunaan lebih dari satu akun oleh satu pengguna yang sama
                    dapat mengakibatkan penangguhan semua akun terkait dan
                    pembatasan akses ke Layanan.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="penggunaan-layanan"
                  number="3"
                  title="PENGGUNAAN LAYANAN"
                  isOpen={openSection === "penggunaan-layanan"}
                  onToggle={() => handleToggle("penggunaan-layanan")}
                >
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    3.1. Penggunaan yang Diperbolehkan
                  </h3>
                  <p>
                    Anda setuju untuk menggunakan Layanan hanya untuk tujuan
                    yang sah dan sesuai dengan Ketentuan ini serta semua hukum
                    dan peraturan yang berlaku di Republik Indonesia. Penggunaan
                    Platform ditujukan untuk mempermudah transaksi jual beli
                    barang bekas yang legal dan aman.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    3.2. Pembatasan Penggunaan
                  </h3>
                  <p>Anda dilarang untuk:</p>
                  <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-md my-4">
                    <ul className="list-disc pl-6 space-y-2 text-gray-800">
                      <li>
                        Menggunakan Layanan untuk tujuan ilegal atau yang
                        melanggar hak pihak ketiga
                      </li>
                      <li>
                        Mengunggah atau menyebarkan konten yang melanggar hukum,
                        memfitnah, cabul, mengancam, atau yang bersifat
                        melecehkan
                      </li>
                      <li>
                        Menjual barang-barang yang dilarang oleh hukum atau
                        kebijakan Bekasin (misalnya, barang curian, narkotika,
                        senjata api ilegal, obat-obatan terlarang, barang hasil
                        pelanggaran HAKI)
                      </li>
                      <li>
                        Melakukan aktivitas yang dapat merusak, melumpuhkan,
                        membebani, atau mengganggu Layanan atau server dan
                        jaringan yang terhubung
                      </li>
                      <li>
                        Mencoba mendapatkan akses tidak sah ke akun pengguna
                        lain atau sistem komputer Bekasin
                      </li>
                      <li>
                        Menggunakan robot, spider, crawler, scraper, atau
                        teknologi otomatis lainnya untuk mengakses Layanan tanpa
                        izin tertulis
                      </li>
                      <li>
                        Melakukan manipulasi harga atau stok yang dapat
                        mengganggu pengalaman pengguna lain
                      </li>
                      <li>
                        Menyebarkan virus, malware, atau kode berbahaya lainnya
                        melalui Platform
                      </li>
                    </ul>
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    3.3. Hak Bekasin untuk Menindak
                  </h3>
                  <p>
                    Bekasin berhak untuk menghapus konten, menangguhkan akses,
                    atau menghentikan akun Pengguna yang melanggar Ketentuan ini
                    tanpa pemberitahuan sebelumnya. Kami juga berhak untuk
                    memberikan informasi akun dan aktivitas pelanggaran kepada
                    pihak berwenang jika diperlukan sesuai dengan ketentuan
                    hukum yang berlaku.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    3.4. Pembaruan dan Perubahan Layanan
                  </h3>
                  <p>
                    Bekasin dapat mengubah, menangguhkan, atau menghentikan
                    sebagian atau seluruh Layanan kapan saja tanpa pemberitahuan
                    sebelumnya. Kami tidak bertanggung jawab kepada Anda atau
                    pihak ketiga mana pun atas perubahan, penangguhan, atau
                    penghentian Layanan tersebut.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="transaksi"
                  number="4"
                  title="TRANSAKSI JUAL BELI"
                  isOpen={openSection === "transaksi"}
                  onToggle={() => handleToggle("transaksi")}
                >
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    4.1. Peran Bekasin
                  </h3>
                  <p>
                    Bekasin bertindak sebagai platform yang memfasilitasi
                    transaksi antara Penjual dan Pembeli. Bekasin tidak memiliki
                    Barang Bekas yang terdaftar dan bukan merupakan pihak dalam
                    kontrak jual beli antara Penjual dan Pembeli, kecuali jika
                    dinyatakan secara eksplisit.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    4.2. Tanggung Jawab Penjual
                  </h3>
                  <p>Penjual bertanggung jawab penuh atas:</p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>
                      Akurasi deskripsi, harga, kondisi, dan legalitas Barang
                      Bekas yang mereka tawarkan
                    </li>
                    <li>
                      Kualitas dan kondisi barang yang sesuai dengan yang
                      diiklankan
                    </li>
                    <li>
                      Pengiriman barang tepat waktu sesuai metode pengiriman
                      yang dipilih
                    </li>
                    <li>
                      Penanganan komplain atau pengembalian barang dari Pembeli
                    </li>
                    <li>
                      Membayar pajak atau biaya lain yang mungkin timbul dari
                      penjualan
                    </li>
                  </ul>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    4.3. Tanggung Jawab Pembeli
                  </h3>
                  <p>Pembeli bertanggung jawab untuk:</p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>
                      Membaca deskripsi produk dengan saksama sebelum melakukan
                      pembelian
                    </li>
                    <li>
                      Memastikan alamat pengiriman yang diberikan akurat dan
                      lengkap
                    </li>
                    <li>
                      Melakukan pembayaran sesuai dengan harga yang disepakati
                    </li>
                    <li>
                      Mengonfirmasi penerimaan barang dalam jangka waktu yang
                      ditentukan
                    </li>
                    <li>Memberikan umpan balik yang jujur dan objektif</li>
                  </ul>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    4.4. Proses Pembayaran
                  </h3>
                  <p>
                    Semua transaksi pembayaran akan diproses melalui gateway
                    pembayaran pihak ketiga yang ditunjuk oleh Bekasin. Bekasin
                    tidak menyimpan informasi kartu kredit atau detail
                    pembayaran sensitif Anda. Pembeli dapat memilih metode
                    pembayaran yang tersedia di Platform, termasuk namun tidak
                    terbatas pada:
                  </p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>Transfer bank</li>
                    <li>Kartu kredit/debit</li>
                    <li>E-wallet (seperti OVO, GoPay, DANA, dll)</li>
                    <li>Gerai ritel (seperti Indomaret, Alfamart, dll)</li>
                    <li>Platform pembayaran pihak ketiga lainnya</li>
                  </ul>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    4.5. Pengiriman dan Pengembalian
                  </h3>
                  <p>
                    Kebijakan pengiriman, pengembalian barang, dan garansi (jika
                    ada) ditentukan oleh masing-masing Penjual, kecuali jika
                    diatur lain oleh Bekasin. Bekasin menyediakan sistem
                    rekening bersama (escrow) untuk melindungi Pembeli dan
                    Penjual, di mana dana pembayaran akan ditahan oleh Bekasin
                    hingga Pembeli mengonfirmasi penerimaan barang dalam kondisi
                    yang sesuai.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    4.6. Pembatalan Transaksi
                  </h3>
                  <p>
                    Pembatalan transaksi dapat dilakukan dalam situasi tertentu
                    sesuai dengan kebijakan Bekasin. Biaya pembatalan mungkin
                    dikenakan tergantung pada tahap transaksi dan alasan
                    pembatalan. Bekasin berhak memutuskan hasil akhir dari
                    sengketa transaksi antara Pembeli dan Penjual berdasarkan
                    bukti yang diberikan.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="konten-pengguna"
                  number="5"
                  title="KONTEN PENGGUNA"
                  isOpen={openSection === "konten-pengguna"}
                  onToggle={() => handleToggle("konten-pengguna")}
                >
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    5.1. Tanggung Jawab atas Konten
                  </h3>
                  <p>
                    Anda bertanggung jawab penuh atas semua Konten yang Anda
                    unggah, posting, atau transmisikan melalui Layanan. Konten
                    harus sesuai dengan hukum yang berlaku dan tidak melanggar
                    hak pihak ketiga.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    5.2. Lisensi Konten
                  </h3>
                  <p>
                    Dengan mengunggah Konten, Anda memberikan Bekasin lisensi
                    non-eksklusif, bebas royalti, berlaku di seluruh dunia,
                    dapat dipindahtangankan, dan dapat disublisensikan untuk
                    menggunakan, mereproduksi, memodifikasi, mengadaptasi,
                    mempublikasikan, menerjemahkan, membuat karya turunan,
                    mendistribusikan, dan menampilkan Konten tersebut sehubungan
                    dengan penyediaan dan promosi Layanan.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    5.3. Jaminan Konten
                  </h3>
                  <p>Anda menyatakan dan menjamin bahwa:</p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>
                      Anda memiliki semua hak yang diperlukan untuk memberikan
                      lisensi tersebut
                    </li>
                    <li>
                      Konten Anda tidak melanggar hak kekayaan intelektual atau
                      hak privasi pihak ketiga mana pun
                    </li>
                    <li>
                      Konten Anda tidak mengandung materi yang melanggar hukum,
                      cabul, memfitnah, atau melecehkan
                    </li>
                    <li>
                      Konten Anda tidak mengandung virus, malware, atau kode
                      berbahaya lainnya
                    </li>
                  </ul>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    5.4. Pemantauan dan Penghapusan Konten
                  </h3>
                  <p>
                    Bekasin berhak, tetapi tidak berkewajiban, untuk memantau
                    dan meninjau Konten yang diunggah ke Platform. Kami dapat
                    menghapus atau menonaktifkan Konten apa pun yang melanggar
                    Ketentuan ini atau yang berpotensi menimbulkan kewajiban
                    hukum, tanpa pemberitahuan sebelumnya.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    5.5. Ulasan dan Penilaian
                  </h3>
                  <p>
                    Sistem ulasan dan penilaian Bekasin dirancang untuk membantu
                    pengguna membuat keputusan yang lebih baik. Anda setuju
                    untuk memberikan ulasan dan penilaian yang jujur, akurat,
                    dan tidak memihak. Ulasan yang mengandung bahasa kasar,
                    intimidasi, atau informasi pribadi dapat dihapus.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="kekayaan-intelektual"
                  number="6"
                  title="KEKAYAAN INTELEKTUAL"
                  isOpen={openSection === "kekayaan-intelektual"}
                  onToggle={() => handleToggle("kekayaan-intelektual")}
                >
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    6.1. Hak Milik Bekasin
                  </h3>
                  <p>
                    Semua hak kekayaan intelektual terkait Layanan (termasuk
                    namun tidak terbatas pada merek dagang "Bekasin", logo,
                    desain, teks, grafik, antarmuka pengguna, ikon visual, foto,
                    perangkat lunak, dan kode sumber) adalah milik Bekasin atau
                    pemberi lisensinya. Tidak ada ketentuan dalam perjanjian ini
                    yang memberikan Anda hak untuk menggunakan kekayaan
                    intelektual Bekasin tanpa izin tertulis sebelumnya.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    6.2. Pelanggaran Hak Kekayaan Intelektual
                  </h3>
                  <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-md my-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <AlertCircle className="h-5 w-5 text-yellow-500" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-yellow-700">
                          Bekasin menghormati hak kekayaan intelektual pihak
                          lain. Jika Anda yakin bahwa karya Anda telah disalin
                          dengan cara yang merupakan pelanggaran hak cipta atau
                          hak kekayaan intelektual lainnya, silakan hubungi kami
                          dengan menyertakan bukti kepemilikan dan detail
                          pelanggaran.
                        </p>
                      </div>
                    </div>
                  </div>
                </AccordionSection>

                <AccordionSection
                  id="privasi"
                  number="7"
                  title="PRIVASI PENGGUNA"
                  isOpen={openSection === "privasi"}
                  onToggle={() => handleToggle("privasi")}
                >
                  <p>
                    Bekasin berkomitmen untuk melindungi privasi Anda.
                    Penggunaan informasi pribadi Anda diatur oleh{" "}
                    <Link
                      href="/legal/privacy-policy"
                      className="text-blue-600 hover:underline"
                    >
                      Kebijakan Privasi
                    </Link>{" "}
                    kami. Dengan menggunakan Layanan kami, Anda menyetujui
                    pengumpulan, penggunaan, dan pengungkapan informasi Anda
                    sebagaimana dijelaskan dalam Kebijakan Privasi.
                  </p>
                  <div className="mt-4 p-4 bg-indigo-50 border-l-4 border-indigo-500 rounded-r-md">
                    <p className="text-gray-700">
                      Kami mendorong Anda untuk membaca{" "}
                      <Link
                        href="/legal/privacy-policy"
                        className="text-indigo-600 font-medium hover:underline"
                      >
                        Kebijakan Privasi
                      </Link>{" "}
                      kami secara menyeluruh untuk memahami bagaimana kami
                      mengelola data pribadi Anda.
                    </p>
                  </div>
                </AccordionSection>

                <AccordionSection
                  id="penyangkalan-jaminan"
                  number="8"
                  title="PENYANGKALAN JAMINAN"
                  isOpen={openSection === "penyangkalan-jaminan"}
                  onToggle={() => handleToggle("penyangkalan-jaminan")}
                >
                  <p>
                    LAYANAN BEKASIN DISEDIAKAN "SEBAGAIMANA ADANYA" DAN
                    "SEBAGAIMANA TERSEDIA" TANPA JAMINAN APAPUN, BAIK TERSURAT
                    MAUPUN TERSIRAT, TERMASUK NAMUN TIDAK TERBATAS PADA JAMINAN
                    KELAYAKAN UNTUK DIPERDAGANGKAN, KESESUAIAN UNTUK TUJUAN
                    TERTENTU, DAN KETIADAAN PELANGGARAN.
                  </p>
                  <p className="mt-2">Bekasin tidak menjamin bahwa:</p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>
                      Layanan akan selalu tersedia, tidak terganggu, aman, atau
                      bebas dari kesalahan
                    </li>
                    <li>
                      Kualitas produk, layanan, informasi, atau materi lain yang
                      dibeli atau diperoleh melalui Layanan akan memenuhi
                      harapan Anda
                    </li>
                    <li>Setiap kesalahan dalam Layanan akan diperbaiki</li>
                    <li>
                      Informasi yang disediakan di Platform akurat, lengkap,
                      atau dapat diandalkan
                    </li>
                  </ul>
                  <div className="mt-4 p-4 bg-orange-50 border-l-4 border-orange-500 rounded-r-md">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <ShieldAlert className="h-5 w-5 text-orange-500" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-orange-700">
                          Anda secara tegas mengakui dan menyetujui bahwa
                          penggunaan Layanan adalah risiko Anda sendiri. Bekasin
                          tidak bertanggung jawab atas tindakan atau kelalaian
                          Pengguna lain, termasuk keakuratan deskripsi barang
                          atau kegagalan untuk menyelesaikan transaksi.
                        </p>
                      </div>
                    </div>
                  </div>
                </AccordionSection>

                <AccordionSection
                  id="batasan-tanggung-jawab"
                  number="9"
                  title="BATASAN TANGGUNG JAWAB"
                  isOpen={openSection === "batasan-tanggung-jawab"}
                  onToggle={() => handleToggle("batasan-tanggung-jawab")}
                >
                  <p>
                    SEJAUH DIIZINKAN OLEH HUKUM YANG BERLAKU, BEKASIN,
                    AFILIASINYA, DIREKTUR, KARYAWAN, AGEN, ATAU PEMBERI
                    LISENSINYA TIDAK AKAN BERTANGGUNG JAWAB ATAS KERUGIAN TIDAK
                    LANGSUNG, INSIDENTAL, KHUSUS, KONSEKUENSIAL, ATAU HUKUMAN,
                    TERMASUK NAMUN TIDAK TERBATAS PADA KEHILANGAN KEUNTUNGAN,
                    DATA, PENGGUNAAN, NAMA BAIK, ATAU KERUGIAN TIDAK BERWUJUD
                    LAINNYA, YANG TIMBUL DARI ATAU SEHUBUNGAN DENGAN:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li>
                      Akses Anda ke atau penggunaan atau ketidakmampuan untuk
                      mengakses atau menggunakan Layanan
                    </li>
                    <li>
                      Setiap perilaku atau konten pihak ketiga pada Layanan,
                      termasuk namun tidak terbatas pada, perilaku memfitnah,
                      menyinggung, atau ilegal dari pengguna lain atau pihak
                      ketiga
                    </li>
                    <li>Setiap konten yang diperoleh dari Layanan</li>
                    <li>
                      Akses tidak sah, penggunaan, atau perubahan transmisi atau
                      konten Anda
                    </li>
                  </ul>
                  <p className="mt-2">
                    Dalam hal apapun, total tanggung jawab kumulatif Bekasin
                    kepada Anda atas semua klaim yang timbul dari atau terkait
                    dengan Layanan atau Ketentuan ini tidak akan melebihi jumlah
                    yang telah Anda bayarkan kepada Bekasin (jika ada) dalam
                    enam (6) bulan terakhir sebelum klaim muncul, atau sejumlah
                    Rp1.000.000 (satu juta Rupiah), mana yang lebih kecil.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="ganti-rugi"
                  number="10"
                  title="GANTI RUGI"
                  isOpen={openSection === "ganti-rugi"}
                  onToggle={() => handleToggle("ganti-rugi")}
                >
                  <p>
                    Anda setuju untuk membela, mengganti rugi, dan membebaskan
                    Bekasin dan afiliasinya, direktur, pejabat, karyawan, dan
                    agennya dari dan terhadap setiap dan semua klaim, kerusakan,
                    kewajiban, kerugian, tanggung jawab, biaya atau utang, dan
                    pengeluaran (termasuk namun tidak terbatas pada biaya
                    pengacara) yang timbul dari:
                  </p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>Penggunaan dan akses Anda ke Layanan</li>
                    <li>
                      Pelanggaran Anda terhadap salah satu ketentuan dari
                      Ketentuan ini
                    </li>
                    <li>
                      Pelanggaran Anda terhadap hak pihak ketiga, termasuk namun
                      tidak terbatas pada hak cipta, kekayaan intelektual, atau
                      hak privasi
                    </li>
                    <li>
                      Setiap klaim bahwa Konten Pengguna Anda menyebabkan
                      kerugian pada pihak ketiga
                    </li>
                  </ul>
                  <p className="mt-2">
                    Kewajiban ganti rugi ini akan tetap berlaku setelah
                    penghentian Ketentuan ini dan penggunaan Layanan oleh Anda.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="penyelesaian-sengketa"
                  number="11"
                  title="PENYELESAIAN SENGKETA DAN HUKUM YANG BERLAKU"
                  isOpen={openSection === "penyelesaian-sengketa"}
                  onToggle={() => handleToggle("penyelesaian-sengketa")}
                >
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    11.1. Hukum yang Berlaku
                  </h3>
                  <p>
                    Ketentuan ini dan setiap perselisihan atau klaim yang timbul
                    dari atau sehubungan dengannya atau pokok bahasannya atau
                    pembentukannya (termasuk sengketa atau klaim
                    non-kontraktual) akan diatur oleh dan ditafsirkan sesuai
                    dengan hukum Republik Indonesia, tanpa memperhatikan
                    pertentangan prinsip hukumnya.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    11.2. Penyelesaian Sengketa
                  </h3>
                  <p>
                    Setiap perselisihan, kontroversi, atau klaim yang timbul
                    dari atau berkaitan dengan Ketentuan ini, atau pelanggaran,
                    pengakhiran atau keabsahannya, akan diupayakan untuk
                    diselesaikan terlebih dahulu melalui musyawarah untuk
                    mufakat antara Para Pihak dalam waktu tiga puluh (30) hari
                    sejak tanggal pemberitahuan sengketa.
                  </p>
                  <p className="mt-2">
                    Apabila sengketa tidak dapat diselesaikan melalui musyawarah
                    dalam jangka waktu tersebut, maka sengketa akan diselesaikan
                    secara eksklusif melalui Badan Arbitrase Nasional Indonesia
                    (BANI) sesuai dengan peraturan prosedur BANI yang berlaku.
                    Tempat arbitrase adalah Jakarta, Indonesia. Putusan
                    arbitrase bersifat final dan mengikat Para Pihak.
                  </p>
                  <div className="mt-4 p-4 bg-gray-50 border-l-4 border-gray-400 rounded-r-md">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <Gavel className="h-5 w-5 text-gray-500" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-gray-700">
                          Meskipun demikian, Bekasin berhak untuk mencari ganti
                          rugi berupa perintah pengadilan (atau jenis ganti rugi
                          mendesak lainnya yang setara) di pengadilan yurisdiksi
                          yang kompeten.
                        </p>
                      </div>
                    </div>
                  </div>
                </AccordionSection>

                <AccordionSection
                  id="perubahan-ketentuan"
                  number="12"
                  title="PERUBAHAN KETENTUAN"
                  isOpen={openSection === "perubahan-ketentuan"}
                  onToggle={() => handleToggle("perubahan-ketentuan")}
                >
                  <p>
                    Bekasin berhak, atas kebijakannya sendiri, untuk mengubah
                    atau mengganti Ketentuan ini kapan saja. Jika perubahan
                    bersifat material, kami akan berupaya memberikan
                    pemberitahuan setidaknya 30 hari sebelum ketentuan baru
                    berlaku. Apa yang merupakan perubahan material akan
                    ditentukan atas kebijakan kami sendiri.
                  </p>
                  <p className="mt-2">
                    Dengan terus mengakses atau menggunakan Layanan kami setelah
                    revisi tersebut berlaku, Anda setuju untuk terikat oleh
                    ketentuan yang direvisi. Jika Anda tidak setuju dengan
                    ketentuan baru, Anda tidak lagi diizinkan untuk menggunakan
                    Layanan. Kami menganjurkan Anda untuk meninjau halaman ini
                    secara berkala untuk mengetahui pembaruan.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="ketentuan-lain"
                  number="13"
                  title="KETENTUAN LAINNYA"
                  isOpen={openSection === "ketentuan-lain"}
                  onToggle={() => handleToggle("ketentuan-lain")}
                >
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    13.1. Keterpisahan (Severability)
                  </h3>
                  <p>
                    Jika ada ketentuan dari Ketentuan ini yang dianggap tidak
                    sah atau tidak dapat diberlakukan oleh pengadilan dengan
                    yurisdiksi yang kompeten, ketentuan tersebut akan ditegakkan
                    sejauh mungkin yang diizinkan, dan ketentuan lainnya dari
                    Ketentuan ini akan tetap berlaku penuh.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    13.2. Pengesampingan (Waiver)
                  </h3>
                  <p>
                    Tidak ada pengesampingan oleh Bekasin atas syarat atau
                    ketentuan apa pun yang tercantum dalam Ketentuan ini yang
                    akan dianggap sebagai pengesampingan lebih lanjut atau
                    berkelanjutan dari syarat atau ketentuan tersebut atau
                    pengesampingan syarat atau ketentuan lainnya, dan kegagalan
                    Bekasin untuk menegaskan hak atau ketentuan berdasarkan
                    Ketentuan ini tidak akan merupakan pengesampingan hak atau
                    ketentuan tersebut.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    13.3. Keseluruhan Perjanjian (Entire Agreement)
                  </h3>
                  <p>
                    Ketentuan ini, bersama dengan{" "}
                    <Link
                      href="/legal/privacy-policy"
                      className="text-blue-600 hover:underline"
                    >
                      Kebijakan Privasi
                    </Link>{" "}
                    dan kebijakan lain yang mungkin dipublikasikan oleh Bekasin
                    di Layanan, merupakan keseluruhan perjanjian antara Anda dan
                    Bekasin mengenai Layanan, dan menggantikan semua perjanjian
                    sebelumnya atau kontemporer, baik lisan maupun tulisan,
                    antara Anda dan Bekasin.
                  </p>
                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    13.4. Pemberitahuan
                  </h3>
                  <p>
                    Bekasin dapat memberikan pemberitahuan kepada Anda melalui
                    email, pemberitahuan umum di Platform, atau metode lain yang
                    wajar. Anda setuju bahwa semua perjanjian, pemberitahuan,
                    pengungkapan, dan komunikasi lain yang kami berikan kepada
                    Anda secara elektronik memenuhi persyaratan hukum apa pun
                    bahwa komunikasi tersebut dilakukan secara tertulis.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="kontak"
                  number="14"
                  title="INFORMASI KONTAK"
                  isOpen={openSection === "kontak"}
                  onToggle={() => handleToggle("kontak")}
                >
                  <p>
                    Jika Anda memiliki pertanyaan tentang Syarat & Ketentuan
                    ini, silakan hubungi kami melalui:
                  </p>
                  <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded-r-md">
                    <div className="flex items-center">
                      <HelpCircle className="h-6 w-6 text-green-600 mr-3" />
                      <div>
                        <p className="text-gray-700">
                          Email:{" "}
                          <a
                            href="mailto:legal@bekasin.com"
                            className="text-green-700 font-medium hover:underline"
                          >
                            legal@bekasin.com
                          </a>
                        </p>
                        <p className="text-gray-700 mt-1">
                          Alamat: Jl. Kaliurang Bar. No.125, Samaan, Kec.
                          Klojen, Kota Malang, Jawa Timur 65112
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-gray-600">
                    Komunikasi terkait Syarat & Ketentuan ini harus dilakukan
                    secara tertulis dan dikirimkan ke alamat email atau alamat
                    fisik yang tercantum di atas.
                  </p>
                </AccordionSection>
              </div>

              <div className="mt-12 border-t border-gray-200 pt-8">
                <p className="text-center text-[14px] text-gray-600">
                  Terima kasih telah menggunakan Bekasin. Kami berharap Anda
                  mendapatkan pengalaman jual beli barang bekas yang
                  menyenangkan dan aman.
                </p>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default TermsPage;
