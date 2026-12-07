/* eslint-disable @typescript-eslint/no-unused-vars */
// app/sustainability/page.tsx
"use client";

import { NextPage } from "next";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import {
  Recycle,
  Users,
  Package,
  Shirt,
  Cpu,
  BookOpen,
  Heart,
  Globe,
  Target,
  Handshake,
  Shield,
  Cookie,
  Info,
  MessageSquare,
} from "lucide-react";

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

// KOMPONEN BARU: Navigasi "Scroll-Spy" yang telah didesain ulang

const SustainabilityPage: NextPage = () => {
  const [activeSection, setActiveSection] = useState("");

  const navItems = useMemo(
    () => [
      { id: "visi", title: "Visi Ekonomi Sirkular" },
      { id: "pilar", title: "Tiga Pilar Dampak" },
      { id: "fokus", title: "Fokus Area Limbah" },
      { id: "kontribusi", title: "Kontribusi Anda" },
    ],
    []
  );

  useEffect(() => {
    const handleScroll = () => {
      const sections = navItems.map((item) => document.getElementById(item.id));
      const scrollPosition = window.scrollY + 150; // Offset agar lebih akurat

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(navItems[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Panggil sekali saat load

    return () => window.removeEventListener("scroll", handleScroll);
  }, [navItems]);

  return (
    <>
      <Head>
        <title>Keberlanjutan & Dampak - Bekasin</title>
        <meta
          name="description"
          content="Pelajari bagaimana Bekasin berkomitmen pada keberlanjutan dan ekonomi sirkular."
        />
      </Head>

      <div className="bg-white min-h-screen">
        {/* Hero Section (Dipertahankan) */}
        <div className="relative h-[50vh] rounded-b-xl sm:h-[60vh] w-full flex items-center justify-center text-center text-white overflow-hidden">
          <Image
            src="/img/sustain.jpg"
            alt="Lingkungan yang hijau dan bersih"
            fill
            className="object-cover brightness-50"
            priority
          />
          <div className="relative z-10 p-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight drop-shadow-lg">
              Misi Keberlanjutan Kami
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg sm:text-xl text-gray-200 drop-shadow-md">
              Memberi kehidupan kedua pada setiap barang, membangun masa depan
              tanpa limbah.
            </p>
          </div>
        </div>

        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
            <LegalLinksBox />

            {/* Konten Utama (Desain Baru) */}
            <main className="lg:flex-grow space-y-20">
              <section id="visi" className="scroll-mt-24">
                <div className="flex items-start gap-5">
                  <div className="flex-shrink-0 bg-green-100 text-green-600 rounded-full p-3">
                    <Globe size={28} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-semibold text-gray-800 mb-4">
                      Visi Kami untuk Ekonomi Sirkular
                    </h2>
                    <p className="text-lg text-gray-600">
                      Di Bekasin, kami percaya model ekonomi linear
                      &quot;ambil-pakai-buang&quot; sudah usang. Kami
                      berkomitmen mempercepat transisi ke{" "}
                      <strong>ekonomi sirkular</strong>, di mana nilai produk
                      dan material dipertahankan selama mungkin. Setiap
                      transaksi di platform kami adalah langkah kecil menuju
                      planet yang lebih sehat.
                    </p>
                  </div>
                </div>
              </section>

              <section id="pilar" className="scroll-mt-24">
                <div className="flex items-start gap-5">
                  <div className="flex-shrink-0 bg-blue-100 text-blue-600 rounded-full p-3">
                    <Handshake size={28} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-semibold text-gray-800 mb-4">
                      Tiga Pilar Dampak Kami
                    </h2>
                    <p className="text-lg text-gray-600 mb-10">
                      Misi kami berdiri di atas tiga pilar utama yang
                      menciptakan dampak positif bagi lingkungan, ekonomi, dan
                      sosial.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      icon: <Recycle className="text-green-600" size={24} />,
                      bgColor: "bg-green-50",
                      title: "Dampak Lingkungan",
                      desc: "Mengurangi limbah TPA, menghemat sumber daya, dan menurunkan jejak karbon dengan memperpanjang siklus hidup produk.",
                    },
                    {
                      icon: <Users className="text-blue-600" size={24} />,
                      bgColor: "bg-blue-50",
                      title: "Dampak Sosial",
                      desc: "Memberdayakan individu dan komunitas untuk mendapat penghasilan tambahan dan akses ke barang terjangkau.",
                    },
                    {
                      icon: <Package className="text-yellow-700" size={24} />,
                      bgColor: "bg-yellow-50",
                      title: "Dampak Ekonomi",
                      desc: "Menciptakan pasar efisien, mendorong bisnis berkelanjutan, dan mempromosikan konsumsi cerdas.",
                    },
                  ].map((pilar) => (
                    <div
                      key={pilar.title}
                      className="bg-white p-6 rounded-xl shadow-md border border-gray-200/80 hover:shadow-lg transition-shadow duration-300"
                    >
                      <div
                        className={`w-12 h-12 flex items-center justify-center rounded-full mb-4 ${pilar.bgColor}`}
                      >
                        {pilar.icon}
                      </div>
                      <h3 className="font-semibold text-xl text-gray-800">
                        {pilar.title}
                      </h3>
                      <p className="text-gray-600 mt-2">{pilar.desc}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section id="fokus" className="scroll-mt-24">
                <div className="flex items-start gap-5">
                  <div className="flex-shrink-0 bg-purple-100 text-purple-600 rounded-full p-3">
                    <Target size={28} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-semibold text-gray-800 mb-4">
                      Fokus Area Pengurangan Limbah
                    </h2>
                    <p className="text-lg text-gray-600 mb-10">
                      Kami secara khusus menargetkan beberapa kategori barang
                      yang memiliki dampak limbah terbesar untuk diberi
                      kehidupan kedua:
                    </p>
                  </div>
                </div>
                <div className="space-y-8">
                  {[
                    {
                      icon: <Shirt size={20} />,
                      color: "text-pink-600",
                      bgColor: "bg-pink-100",
                      title: "Fashion & Tekstil",
                      desc: "Memerangi limbah fast fashion dengan memfasilitasi jual beli pakaian, tas, dan sepatu preloved.",
                    },
                    {
                      icon: <Cpu size={20} />,
                      color: "text-sky-600",
                      bgColor: "bg-sky-100",
                      title: "Elektronik",
                      desc: "Memberikan kesempatan kedua bagi gadget, mengurangi limbah elektronik berbahaya (e-waste).",
                    },
                    {
                      icon: <BookOpen size={20} />,
                      color: "text-amber-600",
                      bgColor: "bg-amber-100",
                      title: "Buku & Media",
                      desc: "Menjaga pengetahuan tetap beredar dengan memfasilitasi pasar untuk buku, CD, dan piringan hitam bekas.",
                    },
                    {
                      icon: <Heart size={20} />,
                      color: "text-red-600",
                      bgColor: "bg-red-100",
                      title: "Hobi & Koleksi",
                      desc: "Menghubungkan para kolektor untuk merawat barang-barang langka dan bernilai.",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-5 p-4 bg-white rounded-lg border border-gray-200/80"
                    >
                      <div
                        className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full ${item.bgColor} ${item.color}`}
                      >
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-800 text-lg">
                          {item.title}
                        </h4>
                        <p className="text-gray-600">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section id="kontribusi" className="scroll-mt-24">
                <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-xl border border-gray-200/80 text-center">
                  <h2 className="text-3xl font-semibold text-gray-800">
                    Bagaimana Anda Bisa Berkontribusi?
                  </h2>
                  <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                    Setiap tindakan berarti. Dengan bergabung bersama Bekasin,
                    Anda secara langsung berkontribusi pada gerakan
                    keberlanjutan.
                  </p>
                  <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-teal-100 text-teal-700 font-bold rounded-full">
                        1
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-800">
                          Membeli Bekas
                        </h4>
                        <p className="text-gray-600 text-sm mt-1">
                          Hemat sumber daya dan energi dengan memilih barang
                          preloved.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-teal-100 text-teal-700 font-bold rounded-full">
                        2
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-800">
                          Menjual Barang Tak Terpakai
                        </h4>
                        <p className="text-gray-600 text-sm mt-1">
                          Beri kesempatan kedua pada barang Anda dan dapatkan
                          penghasilan tambahan.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-teal-100 text-teal-700 font-bold rounded-full">
                        3
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-800">
                          Edukasi & Advokasi
                        </h4>
                        <p className="text-gray-600 text-sm mt-1">
                          Sebarkan semangat ekonomi sirkular. Perubahan besar
                          dimulai dari kita.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-12">
                    <Link
                      href="/"
                      className="inline-block px-10 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-colors shadow-lg hover:shadow-teal-300/50"
                    >
                      Bergabung dengan Gerakan Bekasin
                    </Link>
                  </div>
                </div>
              </section>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};

export default SustainabilityPage;
