// app/cookies/page.tsx
"use client";

import { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { FileText, Cookie, Info, MessageSquare } from "lucide-react";

// KOMPONEN: Ikon generik dari Heroicons (bisa dihapus jika tidak dipakai lagi)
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
      href: "/terms",
      label: "Syarat & Ketentuan",
      icon: <FileText size={18} className="text-blue-500" />,
    },
    {
      href: "/cookies", // <-- Diperbarui agar link ini aktif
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
    // Styling dibuat lebih fleksibel agar mengisi kontainer
    <div className="w-full bg-white rounded-lg shadow-md border border-gray-200/80 overflow-hidden">
      <ul className="space-y-0">
        {legalLinks.map((link, index) => (
          <li key={link.href}>
            <Link
              href={link.href}
              // Menghapus border bawah pada item terakhir untuk tampilan lebih bersih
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

const CookiesPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Kebijakan Cookie - Bekasin</title>
        <meta
          name="description"
          content="Pelajari bagaimana Bekasin menggunakan cookie untuk meningkatkan pengalaman Anda."
        />
      </Head>

      <div className="min-h-screen py-12 sm:py-16 mt-14">
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center mb-4 sm:mb-8">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
              Kebijakan Cookie
            </h1>
            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
              Kami menggunakan cookie untuk membuat pengalaman Anda lebih baik.
              Berikut adalah penjelasan transparan tentang bagaimana dan
              mengapa.
            </p>
          </header>

          {/* Struktur Flexbox Diubah: Sidebar di Kiri, Konten di Kanan */}
          <div className="flex flex-col md:flex-row gap-3 lg:gap-4">
            {/* Sidebar Baru di Sebelah Kiri */}
            <aside className="md:w-64 lg:w-72 flex-shrink-0">
              <div className="sticky top-28">
                <LegalLinksBox />
              </div>
            </aside>

            {/* Konten Utama di Sebelah Kanan */}
            <main className="md:flex-grow bg-white p-6 sm:p-8 lg:p-10 rounded-2xl shadow-lg border border-gray-200/80">
              {/* Konten tetap sama seperti sebelumnya */}
              <div className="p-5 bg-blue-50 border-l-4 border-blue-500 rounded-lg mb-12">
                <h3 className="font-bold text-lg text-blue-900 mb-2">
                  Ringkasan Singkat
                </h3>
                <p className="text-blue-800">
                  Secara singkat, kami menggunakan cookie agar Anda bisa tetap
                  login, menyimpan barang di keranjang, dan memahami bagaimana
                  Anda menggunakan situs kami untuk membuatnya lebih baik. Kami
                  menghargai privasi Anda dan Anda memiliki kontrol penuh atas
                  cookie Anda.
                </p>
              </div>

              <div className="space-y-12">
                {/* Bagian: Apa itu Cookie? */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 bg-indigo-100 text-indigo-600 rounded-full p-2">
                      <Icon path="M12.75 15l3-3m0 0l-3-3m3 3h-7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Apa itu Cookie?
                    </h2>
                  </div>
                  <p className="mt-4 pl-14 text-gray-600">
                    Cookie adalah file teks kecil yang disimpan di komputer atau
                    perangkat seluler Anda saat Anda mengunjungi sebuah situs
                    web. Cookie membantu situs web mengenali perangkat Anda dan
                    mengingat informasi tentang preferensi atau tindakan Anda
                    sebelumnya.
                  </p>
                </section>

                {/* ... sisa konten halaman cookie ... */}
                {/* ... (bagian 'Bagaimana Kami Menggunakan', 'Jenis Cookie', dll. tetap di sini) ... */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 bg-indigo-100 text-indigo-600 rounded-full p-2">
                      <Icon path="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.438.995s.145.755.438.995l1.003.827c.48.398.668 1.03.26 1.431l-1.296 2.247a1.125 1.125 0 01-1.37.49l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.333.183-.582.495-.645.87l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.063-.374-.313-.686-.645-.87a6.52 6.52 0 01-.22-.127c-.324-.196-.72-.257-1.075-.124l-1.217.456a1.125 1.125 0 01-1.37-.49l-1.296-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.437-.995s-.145-.755-.437-.995l-1.004-.827a1.125 1.125 0 01-.26-1.431l1.296-2.247a1.125 1.125 0 011.37-.49l1.217.456c.355.133.75.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.87l.214-1.281z M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Bagaimana Kami Menggunakan Cookie?
                    </h2>
                  </div>
                  <p className="mt-4 pl-14 text-gray-600">
                    Bekasin menggunakan cookie untuk beberapa tujuan penting
                    guna meningkatkan pengalaman Anda di platform kami:
                  </p>
                  <ul className="mt-6 pl-14 space-y-5">
                    {[
                      {
                        title: "Cookie Esensial (Wajib)",
                        desc: "Sangat diperlukan agar situs web berfungsi, seperti untuk login, keranjang belanja, dan keamanan. Tanpa ini, layanan tidak dapat disediakan.",
                      },
                      {
                        title: "Cookie Fungsionalitas",
                        desc: "Mengenali Anda saat kembali, memungkinkan kami mempersonalisasi konten dan mengingat preferensi Anda (misal: bahasa).",
                      },
                      {
                        title: "Cookie Kinerja & Analitik",
                        desc: "Mengumpulkan data anonim tentang cara situs digunakan (misal: Google Analytics) untuk membantu kami meningkatkan layanan.",
                      },
                      {
                        title: "Cookie Pihak Ketiga",
                        desc: "Ditempatkan oleh pihak lain saat Anda menggunakan layanan mereka melalui kami, contohnya saat login dengan Google.",
                      },
                    ].map((item) => (
                      <li key={item.title} className="flex gap-4">
                        <div className="flex-shrink-0 text-indigo-500 mt-1">
                          <Icon path="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800">
                            {item.title}
                          </h4>
                          <p className="text-gray-600">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
                {/* Bagian: Jenis Cookie */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 bg-indigo-100 text-indigo-600 rounded-full p-2">
                      <Icon path="M3.375 19.5h17.25c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v12.75c0 .621.504 1.125 1.125 1.125zM16.5 7.875h.008v.008h-.008V7.875zM12.75 7.875h.008v.008h-.008V7.875zM9 7.875h.008v.008H9V7.875z" />
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Jenis Cookie yang Kami Gunakan
                    </h2>
                  </div>
                  <div className="mt-4 pl-14 space-y-4 text-gray-600">
                    <p>
                      Berikut adalah beberapa contoh cookie spesifik yang
                      mungkin kami gunakan:
                    </p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>
                        <strong>Session Cookies:</strong> Dihapus saat Anda
                        menutup browser, digunakan untuk melacak status login
                        (misal: `next-auth.session-token`).
                      </li>
                      <li>
                        <strong>Persistent Cookies:</strong> Tetap ada untuk
                        jangka waktu tertentu, digunakan untuk mengingat
                        preferensi Anda (via `localStorage`).
                      </li>
                    </ul>
                  </div>
                </section>

                {/* Bagian: Mengelola Cookie */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 bg-indigo-100 text-indigo-600 rounded-full p-2">
                      <Icon path="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.39.44 1.02.12 1.45l-.527.737c-.25.35-.272.806-.108 1.204.166.397.506.71.93.78l.893.15c.543.09.94.56.94 1.11v1.093c0 .55-.397 1.02-.94 1.11l-.893.149c-.424.07-.764.383-.93.78-.164.398-.142.854.108 1.204l.527.738c.32.43.27.96-.12 1.45l-.773.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.506-.78.93l-.15.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.149-.894c-.07-.424-.384-.764-.78-.93-.398-.164-.855-.142-1.205.108l-.737.527a1.125 1.125 0 01-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.272-.806.108-1.204-.166-.397-.506-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.11v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.764-.383.93-.78.164-.398.142-.854-.108-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.506.78-.93l.15-.894z M12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" />
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Bagaimana Cara Mengelola Cookie?
                    </h2>
                  </div>
                  <div className="mt-4 pl-14 space-y-4 text-gray-600">
                    <p>
                      Anda dapat mengontrol dan/atau menghapus cookie sesuai
                      keinginan. Sebagian besar browser web secara otomatis
                      menerima cookie, tetapi Anda biasanya dapat memodifikasi
                      pengaturan browser Anda untuk menolak cookie jika Anda
                      mau.
                    </p>
                    {/* Callout Box untuk Peringatan */}
                    <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-lg my-6">
                      <p className="text-amber-900">
                        <span className="font-bold">Penting:</span> Jika Anda
                        memilih untuk memblokir cookie esensial, Anda mungkin
                        tidak dapat menggunakan semua fitur interaktif di
                        platform Bekasin, seperti login atau menambahkan item ke
                        keranjang.
                      </p>
                    </div>
                    <p>
                      Untuk informasi lebih lanjut, kunjungi{" "}
                      <a
                        href="https://www.aboutcookies.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:text-indigo-800 font-medium hover:underline"
                      >
                        aboutcookies.org
                      </a>
                      .
                    </p>
                  </div>
                </section>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default CookiesPage;
