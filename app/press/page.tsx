// app/press/page.tsx
"use client";

import { NextPage } from "next";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link"; // Import Link untuk routing Next.js
import {
  FileText,
  Cookie,
  Info,
  MessageSquare,
  Newspaper, // Untuk bagian Pers
  Download, // Untuk aset Press Kit
  Mail, // Untuk Kontak Pers
} from "lucide-react";

// KOMPONEN: Ikon generik dari Heroicons (tetap dipertahankan untuk konsistensi gaya)
const Icon = ({ path, className }: { path: string; className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={`w-6 h-6 ${className}`}
    aria-hidden="true"
  >
    <path fillRule="evenodd" d={path} clipRule="evenodd" />
  </svg>
);

// KOMPONEN: Kotak untuk link ke halaman legal lainnya (Sidebar Baru Anda)
const LegalLinksBox = () => {
  const legalLinks = [
    {
      href: "/legal/terms-conditions",
      label: "Syarat & Ketentuan",
      icon: <FileText size={18} className="text-blue-500" />,
    },
    {
      href: "/cookies",
      label: "Kebijakan Cookie",
      icon: <Cookie size={18} className="text-yellow-600" />,
    },
    {
      href: "/press", // <-- Diperbarui agar link ini aktif
      label: "Press & Media",
      icon: <Newspaper size={18} className="text-purple-600" />,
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
    <div className="w-full bg-white rounded-lg shadow-md border border-gray-200/80 overflow-hidden">
      <ul className="space-y-0">
        {legalLinks.map((link, index) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`flex items-center gap-4 px-5 py-4 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50 hover:text-gray-900 ${
                index < legalLinks.length - 1 ? "border-b border-gray-200" : ""
              }`}
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

const PressPage: NextPage = () => {
  // Data dummy. Nantinya bisa diambil dari API/CMS.
  const pressKitAssets = [
    {
      name: "Logo Bekasin (Utama)",
      url: "/img/bekasin.svg",
      preview: "/img/bekasin.svg",
    },
    {
      name: "Logo Bekasin (Putih)",
      url: "/img/bekasin2.svg",
      preview: "/img/bekasin2.svg",
      darkBg: true,
    },
    // Tambahkan aset lain jika ada
  ];

  const pressContacts: { name: string; email: string }[] = [];

  return (
    <>
      <Head>
        <title>Press Kit & Media - Bekasin</title>
        <meta
          name="description"
          content="Informasi untuk media, press kit, dan kontak pers untuk Bekasin."
        />
      </Head>

      <div className="bg-white min-h-screen py-12 sm:py-16 mt-14">
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center mb-4 sm:mb-8">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
              Press & Media
            </h1>
            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
              Sumber daya dan informasi penting untuk jurnalis, blogger, dan
              mitra media.
            </p>
          </header>

          <div className="flex flex-col md:flex-row gap-2 lg:gap-4">
            {/* Sidebar di Sebelah Kiri */}
            <aside className="md:w-64 lg:w-72 flex-shrink-0">
              <div className="sticky top-28">
                <LegalLinksBox />
              </div>
            </aside>

            {/* Konten Utama */}
            <main className="md:flex-grow bg-white p-6 sm:p-8 lg:p-10 rounded-2xl shadow-lg border border-gray-200/80">
              {/* Ringkasan / TL;DR */}
              <div className="p-5 bg-blue-50 border-l-4 border-blue-500 rounded-lg mb-12">
                <h3 className="font-bold text-lg text-blue-900 mb-2">
                  Selamat Datang di Ruang Pers Bekasin!
                </h3>
                <p className="text-blue-800">
                  Temukan informasi penting tentang misi kami, unduh aset media,
                  dan temukan kontak pers yang tepat untuk pertanyaan Anda. Kami
                  siap membantu Anda meliput Bekasin.
                </p>
              </div>

              <div className="space-y-12">
                {/* Bagian: Tentang Bekasin */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 bg-indigo-100 text-indigo-600 rounded-full p-2">
                      <Icon path="M12 21a9 9 0 100-18 9 9 0 000 18zM12 10.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM12 15a1 1 0 01-1-1V8a1 1 0 112 0v6a1 1 0 01-1 1z" />{" "}
                      {/* Ikon: Info Circle */}
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Tentang Bekasin
                    </h2>
                  </div>
                  <p className="mt-4 pl-14 text-gray-600">
                    Bekasin adalah platform e-commerce inovatif berbasis GIS
                    yang berfokus pada ekonomi sirkular. Misi kami adalah
                    memberikan kehidupan kedua bagi barang bekas dan menciptakan
                    pasar yang aman, terpercaya, dan berkelanjutan. Dengan
                    menghubungkan pembeli, penjual, dan pengrajin daur ulang,
                    kami bertujuan untuk mengurangi limbah dan membangun
                    komunitas yang lebih sadar lingkungan.
                  </p>
                </section>

                {/* Bagian: Press Kit */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 bg-indigo-100 text-indigo-600 rounded-full p-2">
                      <Download size={24} className="text-indigo-600" />
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Press Kit
                    </h2>
                  </div>
                  <p className="mt-4 pl-14 text-gray-600">
                    Silakan gunakan aset-aset berikut untuk keperluan media.
                    Untuk penggunaan di luar pedoman standar, mohon hubungi
                    kami.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8 pl-14">
                    {pressKitAssets.map((asset, index) => (
                      <div
                        key={index}
                        className={`border border-gray-200 rounded-lg p-4 text-center flex flex-col items-center justify-between transition-shadow duration-200 hover:shadow-md ${
                          asset.darkBg ? "bg-gray-800" : "bg-white"
                        }`}
                      >
                        <div className="h-28 flex items-center justify-center mb-4 w-full">
                          <Image
                            src={asset.preview}
                            alt={asset.name}
                            width={100} // Ukuran diperbesar untuk preview lebih baik
                            height={100}
                            className="max-h-24 object-contain"
                          />
                        </div>
                        <p
                          className={`text-sm font-semibold mb-3 ${
                            asset.darkBg ? "text-gray-200" : "text-gray-700"
                          }`}
                        >
                          {asset.name}
                        </p>
                        <a
                          href={asset.url}
                          download
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-md hover:bg-blue-600 transition-colors duration-200"
                        >
                          <Download size={16} /> Unduh
                        </a>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Bagian: Kontak Pers */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 bg-indigo-100 text-indigo-600 rounded-full p-2">
                      <Mail size={24} className="text-indigo-600" />
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Kontak Pers
                    </h2>
                  </div>
                  <p className="mt-4 pl-14 text-gray-600">
                    Untuk pertanyaan media, wawancara, atau informasi lebih
                    lanjut, silakan hubungi tim kami:
                  </p>
                  {pressContacts.length > 0 ? (
                    <ul className="mt-6 pl-14 space-y-4">
                      {pressContacts.map((contact) => (
                        <li
                          key={contact.email}
                          className="flex items-center gap-3"
                        >
                          <Mail size={18} className="text-gray-500" />
                          <div>
                            <p className="font-semibold text-gray-800">
                              {contact.name}
                            </p>
                            <a
                              href={`mailto:${contact.email}`}
                              className="text-blue-600 hover:underline text-sm"
                            >
                              {contact.email}
                            </a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 pl-14 text-sm text-gray-500">
                      Kontak media belum tersedia.
                    </p>
                  )}
                  {/* Bagian Berita Terbaru/Liputan (jika ada data) */}
                  {/* <h3 className="text-xl font-semibold text-gray-800 mt-10 mb-4 pl-14">Liputan Terbaru</h3>
                  <ul className="mt-4 pl-14 space-y-3 list-disc list-inside text-gray-600">
                    <li>
                      <a href="#" className="text-blue-600 hover:underline">TechCrunch: "Bekasin Raises Seed Round to Tackle Second-hand Market"</a> - 15 Mei 2025
                    </li>
                    <li>
                      <a href="#" className="text-blue-600 hover:underline">DailySocial: "Startup Lokal Bekasin Tawarkan Solusi GIS untuk E-commerce Bekas"</a> - 10 Mei 2025
                    </li>
                  </ul> */}
                </section>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default PressPage;
