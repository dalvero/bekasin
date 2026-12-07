/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Database,
  Users,
  Cookie,
  Lock,
  Share2,
  FileText,
  Info,
  Mail,
  ClipboardList,
  UserCheck,
  AlertTriangle,
  ExternalLink,
  CalendarDays,
  MessageCircle,
  ChevronDown,
  MessageSquare,
} from "lucide-react";

// KOMPONEN: Kotak untuk link ke halaman legal lainnya
const LegalLinksBox = () => {
  const legalLinks = [
    {
      href: "/terms",
      label: "Syarat & Ketentuan",
      icon: <FileText size={18} className="text-blue-500" />,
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

const PrivacyPolicyPage = () => {
  const [lastUpdated, setLastUpdated] = useState("");
  const [openSection, setOpenSection] = useState<string | null>(
    "informasi-dikumpulkan"
  );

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
          Kebijakan Privasi | Bekasin - Platform Jual Beli Barang Bekas
          Terpercaya
        </title>
        <meta
          name="description"
          content="Kebijakan Privasi Bekasin menjelaskan bagaimana kami mengumpulkan, menggunakan, dan melindungi informasi pribadi Anda saat menggunakan layanan kami."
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
            <div className="inline-block p-2 bg-green-100 rounded-lg mb-4">
              <Shield className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-800 mb-4">
              Kebijakan Privasi
            </h1>
            <div className="flex items-center justify-center space-x-2">
              <p className="text-md sm:text-lg text-gray-600">
                Terakhir diperbarui:{" "}
                <span className="font-medium">{lastUpdated}</span>
              </p>
              <div className="h-4 w-px bg-gray-300"></div>
              <span className="text-green-600 flex items-center">
                <ClipboardList className="w-4 h-4 mr-1" />
                Komitmen privasi Anda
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
                  <Info className="h-6 w-6 text-blue-500" />
                </div>
                <div className="ml-3 text-left">
                  <h3 className="font-medium text-gray-800">
                    Pentingnya Privasi Anda
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Di Bekasin, kami menghargai privasi Anda dan berkomitmen
                    untuk melindungi informasi pribadi Anda. Dokumen ini
                    menjelaskan bagaimana kami mengumpulkan, menggunakan, dan
                    melindungi data Anda saat menggunakan layanan kami.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.header>

          <div className="flex flex-col lg:flex-row gap-4 lg:gap-4">
            <LegalLinksBox />

            <main className="lg:flex-grow bg-white p-5 sm:p-8 rounded-xl shadow-lg border border-gray-200">
              <section id="pendahuluan" className="mb-10">
                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-r-md">
                  <p className="text-gray-700 leading-relaxed prose prose-sm sm:prose-base lg:prose-lg max-w-none">
                    Selamat datang di Bekasin! Dengan menggunakan layanan kami,
                    Anda mengakui bahwa Anda telah membaca dan memahami
                    Kebijakan Privasi ini dan menyetujui pengumpulan,
                    penggunaan, dan pembagian informasi Anda sebagaimana
                    dijelaskan di sini. Jika Anda tidak setuju dengan ketentuan
                    Kebijakan Privasi ini, mohon untuk tidak mengakses Layanan.
                  </p>
                </div>
              </section>

              <div className="space-y-2">
                <AccordionSection
                  id="informasi-dikumpulkan"
                  number="1"
                  title="INFORMASI YANG KAMI KUMPULKAN"
                  isOpen={openSection === "informasi-dikumpulkan"}
                  onToggle={() => handleToggle("informasi-dikumpulkan")}
                >
                  <p>
                    Kami dapat mengumpulkan informasi tentang Anda dalam
                    berbagai cara. Informasi yang dapat kami kumpulkan melalui
                    Layanan meliputi:
                  </p>

                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3 flex items-center">
                    <UserCheck className="w-5 h-5 mr-2 text-indigo-600" />
                    1.1. Data Pribadi yang Anda Berikan
                  </h3>
                  <p>
                    Informasi identifikasi pribadi, seperti nama, alamat email,
                    nomor telepon, alamat pos, dan informasi demografis lainnya
                    (seperti usia, jenis kelamin, kota asal, dan minat) yang
                    Anda berikan secara sukarela kepada kami saat Anda mendaftar
                    dengan Layanan atau saat Anda memilih untuk berpartisipasi
                    dalam berbagai aktivitas terkait Layanan.
                  </p>

                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3 flex items-center">
                    <Database className="w-5 h-5 mr-2 text-indigo-600" />
                    1.2. Data Derivatif (Informasi Penggunaan)
                  </h3>
                  <p>
                    Informasi yang dikumpulkan server kami secara otomatis saat
                    Anda mengakses Layanan, seperti alamat IP Anda, jenis
                    browser Anda, sistem operasi Anda, waktu akses Anda, dan
                    halaman yang telah Anda lihat secara langsung sebelum dan
                    sesudah mengakses Layanan.
                  </p>

                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3 flex items-center">
                    <ClipboardList className="w-5 h-5 mr-2 text-indigo-600" />
                    1.3. Data Keuangan
                  </h3>
                  <p>
                    Data keuangan, seperti data yang berkaitan dengan metode
                    pembayaran Anda yang mungkin kami kumpulkan saat Anda
                    melakukan transaksi. Kami menyimpan sangat sedikit data
                    keuangan, karena sebagian besar disimpan oleh pemroses
                    pembayaran pihak ketiga kami yang terpercaya.
                  </p>

                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3 flex items-center">
                    <Users className="w-5 h-5 mr-2 text-indigo-600" />
                    1.4. Data dari Jaringan Sosial
                  </h3>
                  <p>
                    Informasi pengguna dari situs jejaring sosial, seperti
                    Facebook, Google, Instagram, termasuk nama Anda, nama
                    pengguna jejaring sosial Anda, lokasi, jenis kelamin,
                    tanggal lahir, alamat email, foto profil, jika Anda
                    menghubungkan akun Anda ke jejaring sosial tersebut.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="penggunaan-informasi"
                  number="2"
                  title="BAGAIMANA KAMI MENGGUNAKAN INFORMASI ANDA"
                  isOpen={openSection === "penggunaan-informasi"}
                  onToggle={() => handleToggle("penggunaan-informasi")}
                >
                  <p>
                    Memiliki informasi yang akurat tentang Anda memungkinkan
                    kami untuk memberikan Anda pengalaman yang lancar, efisien,
                    dan disesuaikan. Secara khusus, kami dapat menggunakan
                    informasi yang dikumpulkan tentang Anda melalui Layanan
                    untuk:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li>Membuat dan mengelola akun Anda</li>
                    <li>
                      Memproses transaksi Anda dan mengirimkan pemberitahuan
                      terkait
                    </li>
                    <li>Memfasilitasi komunikasi antar pengguna</li>
                    <li>
                      Memberikan dukungan pelanggan dan menanggapi pertanyaan
                      Anda
                    </li>
                    <li>
                      Menganalisis penggunaan dan tren untuk meningkatkan
                      pengalaman Anda dengan Layanan
                    </li>
                    <li>
                      Mencegah aktivitas penipuan, memantau terhadap pencurian,
                      dan melindungi dari aktivitas kriminal
                    </li>
                    <li>
                      Meminta umpan balik dan menghubungi Anda tentang
                      penggunaan Layanan oleh Anda
                    </li>
                    <li>Menyelesaikan perselisihan dan memecahkan masalah</li>
                    <li>
                      Mengirimkan buletin, promosi, dan informasi lain terkait
                      Layanan kami kepada Anda
                    </li>
                    <li>Mematuhi kewajiban hukum dan peraturan</li>
                  </ul>
                </AccordionSection>

                <AccordionSection
                  id="pembagian-informasi"
                  number="3"
                  title="BAGAIMANA KAMI MEMBAGIKAN INFORMASI ANDA"
                  isOpen={openSection === "pembagian-informasi"}
                  onToggle={() => handleToggle("pembagian-informasi")}
                >
                  <p>
                    Kami dapat membagikan informasi yang telah kami kumpulkan
                    tentang Anda dalam situasi tertentu. Informasi Anda dapat
                    diungkapkan sebagai berikut:
                  </p>

                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    3.1. Oleh Hukum atau untuk Melindungi Hak
                  </h3>
                  <p>
                    Jika kami percaya bahwa pelepasan informasi tentang Anda
                    diperlukan untuk menanggapi proses hukum, untuk menyelidiki
                    atau memperbaiki potensi pelanggaran kebijakan kami, atau
                    untuk melindungi hak, properti, dan keselamatan orang lain.
                  </p>

                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3 flex items-center">
                    <Share2 className="w-5 h-5 mr-2 text-teal-600" />
                    3.2. Penyedia Layanan Pihak Ketiga
                  </h3>
                  <p>
                    Kami dapat membagikan informasi Anda dengan pihak ketiga
                    yang melakukan layanan untuk kami atau atas nama kami,
                    termasuk pemrosesan pembayaran, analisis data, pengiriman
                    email, layanan hosting, layanan pelanggan, dan bantuan
                    pemasaran.
                  </p>

                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    3.3. Komunikasi Pemasaran
                  </h3>
                  <p>
                    Dengan persetujuan Anda, atau dengan kesempatan bagi Anda
                    untuk menarik persetujuan, kami dapat membagikan informasi
                    Anda dengan pihak ketiga untuk tujuan pemasaran, sebagaimana
                    diizinkan oleh hukum.
                  </p>

                  <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
                    3.4. Interaksi Pengguna Lain
                  </h3>
                  <p>
                    Jika Anda berinteraksi dengan pengguna lain dari Layanan,
                    pengguna tersebut mungkin melihat nama Anda, foto profil,
                    dan deskripsi aktivitas Anda, termasuk mengirim undangan ke
                    pengguna lain, mengobrol dengan pengguna lain, menyukai
                    postingan.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="cookie-teknologi"
                  number="4"
                  title="COOKIE DAN TEKNOLOGI PELACAKAN SERUPA"
                  isOpen={openSection === "cookie-teknologi"}
                  onToggle={() => handleToggle("cookie-teknologi")}
                >
                  <div className="flex items-start bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-md my-4">
                    <Cookie className="w-8 h-8 mr-3 text-yellow-600 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-gray-700">
                        Kami dapat menggunakan cookie, suar web, piksel
                        pelacakan, dan teknologi pelacakan serupa lainnya di
                        Layanan untuk membantu menyesuaikan Layanan dan
                        meningkatkan pengalaman Anda. Ketika Anda mengakses
                        Layanan, informasi pribadi Anda tidak dikumpulkan
                        melalui penggunaan teknologi pelacakan. Sebagian besar
                        browser diatur untuk menerima cookie secara default.
                      </p>
                      <p className="text-gray-700 mt-2">
                        Anda dapat menghapus atau menolak cookie, tetapi
                        ketahuilah bahwa tindakan tersebut dapat memengaruhi
                        ketersediaan dan fungsionalitas Layanan.
                      </p>
                      <p className="text-gray-700 mt-2">
                        Untuk informasi lebih lanjut tentang cara kami
                        menggunakan cookie, silakan merujuk ke{" "}
                        <Link
                          href="/legal/cookie-policy"
                          className="text-blue-600 hover:underline"
                        >
                          Kebijakan Cookie
                        </Link>{" "}
                        kami.
                      </p>
                    </div>
                  </div>
                </AccordionSection>

                <AccordionSection
                  id="keamanan-data"
                  number="5"
                  title="KEAMANAN DATA ANDA"
                  isOpen={openSection === "keamanan-data"}
                  onToggle={() => handleToggle("keamanan-data")}
                >
                  <div className="flex items-start bg-green-50 border-l-4 border-green-500 p-4 rounded-r-md my-4">
                    <Lock className="w-8 h-8 mr-3 text-green-600 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-gray-700">
                        Kami menggunakan tindakan keamanan administratif,
                        teknis, dan fisik untuk membantu melindungi informasi
                        pribadi Anda. Meskipun kami telah mengambil
                        langkah-langkah yang wajar untuk mengamankan informasi
                        pribadi yang Anda berikan kepada kami, harap ketahui
                        bahwa terlepas dari upaya kami, tidak ada tindakan
                        keamanan yang sempurna atau tidak dapat ditembus.
                      </p>
                      <p className="text-gray-700 mt-2">
                        Setiap informasi yang diungkapkan secara online rentan
                        terhadap intersepsi dan penyalahgunaan oleh pihak yang
                        tidak berwenang. Oleh karena itu, kami tidak dapat
                        menjamin keamanan penuh jika Anda memberikan informasi
                        pribadi.
                      </p>
                    </div>
                  </div>
                </AccordionSection>

                <AccordionSection
                  id="penyimpanan-data"
                  number="6"
                  title="PENYIMPANAN DATA"
                  isOpen={openSection === "penyimpanan-data"}
                  onToggle={() => handleToggle("penyimpanan-data")}
                >
                  <p>
                    Kami akan menyimpan informasi pribadi Anda hanya selama
                    diperlukan untuk tujuan yang ditetapkan dalam Kebijakan
                    Privasi ini, kecuali periode penyimpanan yang lebih lama
                    diperlukan atau diizinkan oleh hukum (seperti pajak,
                    akuntansi, atau persyaratan hukum lainnya). Ketika kami
                    tidak lagi memiliki kebutuhan bisnis yang sah untuk
                    memproses informasi pribadi Anda, kami akan menghapus atau
                    menganonimkannya.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="hak-anda"
                  number="7"
                  title="HAK DAN PILIHAN ANDA"
                  isOpen={openSection === "hak-anda"}
                  onToggle={() => handleToggle("hak-anda")}
                >
                  <p>
                    Tergantung pada yurisdiksi Anda, Anda mungkin memiliki hak
                    tertentu sehubungan dengan informasi pribadi Anda. Hak-hak
                    ini dapat mencakup:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li>
                      <strong>Hak untuk mengakses:</strong> Anda berhak meminta
                      salinan informasi pribadi Anda yang kami miliki.
                    </li>
                    <li>
                      <strong>Hak untuk memperbaiki:</strong> Anda berhak
                      meminta kami untuk memperbaiki informasi pribadi yang Anda
                      yakini tidak akurat.
                    </li>
                    <li>
                      <strong>Hak untuk menghapus:</strong> Anda berhak meminta
                      kami untuk menghapus informasi pribadi Anda, dalam kondisi
                      tertentu.
                    </li>
                    <li>
                      <strong>Hak untuk membatasi pemrosesan:</strong> Anda
                      berhak meminta kami untuk membatasi pemrosesan informasi
                      pribadi Anda, dalam kondisi tertentu.
                    </li>
                    <li>
                      <strong>Hak untuk menolak pemrosesan:</strong> Anda berhak
                      menolak pemrosesan informasi pribadi Anda oleh kami, dalam
                      kondisi tertentu.
                    </li>
                    <li>
                      <strong>Hak atas portabilitas data:</strong> Anda berhak
                      meminta agar kami mentransfer data yang telah kami
                      kumpulkan kepada organisasi lain, dalam kondisi tertentu.
                    </li>
                  </ul>
                  <p className="mt-4">
                    Jika Anda ingin menggunakan salah satu dari hak-hak ini,
                    silakan hubungi kami menggunakan detail kontak yang
                    disediakan di bawah.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="privasi-anak"
                  number="8"
                  title="PRIVASI ANAK-ANAK"
                  isOpen={openSection === "privasi-anak"}
                  onToggle={() => handleToggle("privasi-anak")}
                >
                  <div className="flex items-start bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md my-4">
                    <AlertTriangle className="w-8 h-8 mr-3 text-red-600 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-gray-700">
                        Layanan kami tidak ditujukan untuk anak-anak di bawah
                        usia 13 tahun (atau usia lain yang relevan sebagaimana
                        disyaratkan oleh hukum setempat). Kami tidak secara
                        sadar mengumpulkan informasi pribadi dari anak-anak di
                        bawah usia ini.
                      </p>
                      <p className="text-gray-700 mt-2">
                        Jika Anda adalah orang tua atau wali dan Anda mengetahui
                        bahwa anak Anda telah memberikan kami Informasi Pribadi,
                        silakan hubungi kami. Jika kami mengetahui bahwa kami
                        telah mengumpulkan Informasi Pribadi dari anak-anak
                        tanpa verifikasi persetujuan orang tua, kami mengambil
                        langkah-langkah untuk menghapus informasi tersebut dari
                        server kami.
                      </p>
                    </div>
                  </div>
                </AccordionSection>

                <AccordionSection
                  id="tautan-pihak-ketiga"
                  number="9"
                  title="TAUTAN KE SITUS WEB PIHAK KETIGA"
                  isOpen={openSection === "tautan-pihak-ketiga"}
                  onToggle={() => handleToggle("tautan-pihak-ketiga")}
                >
                  <p className="flex items-center text-gray-700">
                    <ExternalLink className="w-5 h-5 mr-2 text-gray-500 flex-shrink-0" />
                    Layanan dapat berisi tautan ke situs web dan aplikasi pihak
                    ketiga yang menarik, termasuk iklan dan layanan eksternal,
                    yang tidak berafiliasi dengan kami. Setelah Anda menggunakan
                    tautan ini untuk meninggalkan Layanan, informasi apa pun
                    yang Anda berikan kepada pihak ketiga ini tidak tercakup
                    dalam Kebijakan Privasi ini.
                  </p>
                  <p className="mt-2">
                    Sebelum mengunjungi dan memberikan informasi apa pun ke
                    situs web pihak ketiga mana pun, Anda harus memberi tahu
                    diri Anda sendiri tentang kebijakan dan praktik privasi
                    (jika ada) dari pihak ketiga yang bertanggung jawab atas
                    situs web tersebut. Kami tidak bertanggung jawab atas konten
                    atau praktik dan kebijakan privasi dan keamanan pihak ketiga
                    mana pun.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="perubahan-kebijakan"
                  number="10"
                  title="PERUBAHAN PADA KEBIJAKAN PRIVASI INI"
                  isOpen={openSection === "perubahan-kebijakan"}
                  onToggle={() => handleToggle("perubahan-kebijakan")}
                >
                  <p className="flex items-center text-gray-700">
                    <CalendarDays className="w-5 h-5 mr-2 text-gray-500 flex-shrink-0" />
                    Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke
                    waktu. Versi yang diperbarui akan ditunjukkan oleh tanggal
                    "Terakhir diperbarui" yang diperbarui dan versi yang
                    diperbarui akan berlaku segera setelah dapat diakses.
                  </p>
                  <p className="mt-2">
                    Jika kami membuat perubahan material pada Kebijakan Privasi
                    ini, kami dapat memberi tahu Anda baik dengan memposting
                    pemberitahuan tentang perubahan tersebut secara mencolok
                    atau dengan langsung mengirimi Anda pemberitahuan. Kami
                    mendorong Anda untuk meninjau Kebijakan Privasi ini secara
                    berkala untuk tetap mendapat informasi tentang bagaimana
                    kami melindungi informasi Anda.
                  </p>
                </AccordionSection>

                <AccordionSection
                  id="hubungi-kami"
                  number="11"
                  title="HUBUNGI KAMI"
                  isOpen={openSection === "hubungi-kami"}
                  onToggle={() => handleToggle("hubungi-kami")}
                >
                  <p>
                    Jika Anda memiliki pertanyaan atau komentar tentang
                    Kebijakan Privasi ini, silakan hubungi kami di:
                  </p>
                  <div className="mt-4 p-4 bg-indigo-50 border-l-4 border-indigo-500 rounded-r-md">
                    <div className="flex items-start">
                      <Mail className="h-6 w-6 text-indigo-600 mr-3 flex-shrink-0" />
                      <div>
                        <p className="text-gray-700 font-medium">
                          Bekasin - Platform Jual Beli Barang Bekas
                        </p>
                        <p className="text-gray-700 mt-1">
                          Email:{" "}
                          <a
                            href="mailto:privacy@bekasin.com"
                            className="text-indigo-700 hover:underline"
                          >
                            privacy@bekasin.com
                          </a>
                        </p>
                        <p className="text-gray-700 mt-1">
                          Alamat: Jl. Kaliurang Bar. No.125, Samaan, Kec.
                          Klojen, Kota Malang, Jawa Timur 65112
                        </p>
                        <p className="text-gray-700 mt-1">
                          (Atau melalui formulir kontak di{" "}
                          <Link
                            href="/contact"
                            className="text-indigo-700 hover:underline"
                          >
                            Halaman Kontak Kami
                          </Link>
                          )
                        </p>
                      </div>
                    </div>
                  </div>
                </AccordionSection>
              </div>

              <div className="mt-12 border-t border-gray-200 pt-8">
                <p className="text-center text-[14px] text-gray-600">
                  Terima kasih telah mempercayai Bekasin dengan informasi
                  pribadi Anda. Kami berkomitmen untuk melindungi privasi dan
                  keamanan data Anda.
                </p>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrivacyPolicyPage;
