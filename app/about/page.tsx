"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";

const faqData = [
  {
    question: "Apa sih visi dari Bekasin?",
    answer:
      "Visi kami adalah menciptakan ekosistem jual beli barang bekas yang mudah, aman, dan menyenangkan, sekaligus mempromosikan gaya hidup berkelanjutan (sustainable lifestyle) dengan memberi kesempatan kedua untuk setiap barang.",
  },
  {
    question: "Kenapa harus beli barang bekas di sini?",
    answer:
      "Selain lebih hemat, kamu bisa menemukan barang-barang unik yang udah nggak ada di pasaran. Plus, setiap pembelianmu berkontribusi mengurangi limbah dan jejak karbon. Kualitas? Tenang, kami ada proses kurasi!",
  },
  {
    question: "Bagaimana cara kerja platform ini?",
    answer:
      "Gampang banget! Penjual bisa posting barang bekas mereka dengan deskripsi dan foto. Pembeli bisa browsing, tanya-tanya, dan melakukan transaksi aman melalui platform kami. Kami bantu prosesnya dari awal sampai akhir.",
  },
  {
    question: "Apakah barangnya terjamin kualitasnya?",
    answer:
      "Kami mendorong penjual untuk jujur mendeskripsikan kondisi barang. Beberapa kategori barang mungkin melewati proses verifikasi atau kurasi tambahan dari tim kami untuk memastikan kualitas yang layak.",
  },
];

export default function AboutPage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="w-full max-w-[960px] mx-auto my-5 p-5 bg-white rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.06)] overflow-hidden">
      <header className="text-center mb-6 pb-3 border-b border-[#e0e0e0] mt-2">
        <h1 className="text-2xl text-[#5ea3a3] mb-1.5 font-semibold">
          Tentang Kami
        </h1>
        <p className="text-sm text-[#555] italic">
          Memberi Kehidupan Kedua, Menciptakan Cerita Baru.
        </p>
      </header>

      <section className="mb-6">
        <h2 className="text-lg text-[#333] mb-3 font-semibold border-l-4 border-[#5ea3a3] pl-3">
          Misi Kami
        </h2>
        <p className="text-sm text-[#555] mb-3">
          Kami percaya setiap barang punya cerita dan nilai. Di Bekasin, kami
          menghubungkan para pencari harta karun dengan barang-barang preloved
          berkualitas, membangun komunitas yang peduli lingkungan dan gaya hidup
          cerdas.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-lg text-[#333] mb-3 font-semibold border-l-4 border-[#488b8f] pl-3">
          Kenapa Pilih Kami?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#f9f9f9] p-5 rounded-lg text-center border border-[#e0e0e0] transition duration-200 ease-in-out hover:-translate-y-1.5 hover:shadow-[0_6px_12px_rgba(0,0,0,0.1)] flex flex-col items-center">
            <Image
              src="/images/ramah.svg"
              alt="Ramah Lingkungan"
              width={84}
              height={84}
              className="block mb-3 mx-auto"
            />
            <h3 className="text-base mb-1.5 font-semibold text-[#5ea3a3]">
              Ramah Lingkungan
            </h3>
            <p className="text-[0.85rem] text-[#555] leading-snug">
              Kurangi limbah tekstil dan elektronik dengan membeli barang bekas.
            </p>
          </div>
          <div className="bg-[#f9f9f9] p-5 rounded-lg text-center border border-[#e0e0e0] transition duration-200 ease-in-out hover:-translate-y-1.5 hover:shadow-[0_6px_12px_rgba(0,0,0,0.1)] flex flex-col items-center">
            <Image
              src="/images/unik.svg"
              alt="Unik & Langka"
              width={64}
              height={64}
              className="block mb-3 mx-auto"
            />
            <h3 className="text-base mb-1.5 font-semibold text-[#5ea3a3]">
              Unik & Langka
            </h3>
            <p className="text-[0.85rem] text-[#555] leading-snug">
              Temukan item vintage, koleksi, atau barang yang sudah tidak
              diproduksi lagi.
            </p>
          </div>
          <div className="bg-[#f9f9f9] p-5 rounded-lg text-center border border-[#e0e0e0] transition duration-200 ease-in-out hover:-translate-y-1.5 hover:shadow-[0_6px_12px_rgba(0,0,0,0.1)] flex flex-col items-center">
            <Image
              src="/images/terjangkau.svg"
              alt="Harga Terjangkau"
              width={84}
              height={84}
              className="block mb-3 mx-auto"
            />
            <h3 className="text-base mb-1.5 font-semibold text-[#5ea3a3]">
              Harga Terjangkau
            </h3>
            <p className="text-[0.85rem] text-[#555] leading-snug">
              Dapatkan barang berkualitas dengan harga yang jauh lebih
              bersahabat.
            </p>
          </div>
          <div className="bg-[#f9f9f9] p-5 rounded-lg text-center border border-[#e0e0e0] transition duration-200 ease-in-out hover:-translate-y-1.5 hover:shadow-[0_6px_12px_rgba(0,0,0,0.1)] flex flex-col items-center">
            <Image
              src="/images/solid.svg"
              alt="Komunitas Solid"
              width={74}
              height={74}
              className="block mb-3 mx-auto"
            />
            <h3 className="text-base mb-1.5 font-semibold text-[#5ea3a3]">
              Komunitas Solid
            </h3>
            <p className="text-[0.85rem] text-[#555] leading-snug">
              Bergabung dengan komunitas pembeli dan penjual yang suportif.
            </p>
          </div>
          <div className="bg-[#f9f9f9] p-5 rounded-lg text-center border border-[#e0e0e0] transition duration-200 ease-in-out hover:-translate-y-1.5 hover:shadow-[0_6px_12px_rgba(0,0,0,0.1)] flex flex-col items-center">
            <Image
              src="/images/aman.svg"
              alt="Transaksi Aman"
              width={64}
              height={64}
              className="block mb-3 mx-auto"
            />
            <h3 className="text-base mb-1.5 font-semibold text-[#5ea3a3]">
              Transaksi Aman
            </h3>
            <p className="text-[0.85rem] text-[#555] leading-snug">
              Sistem pembayaran dan pengiriman yang terpercaya dan aman.
            </p>
          </div>
          <div className="bg-[#f9f9f9] p-5 rounded-lg text-center border border-[#e0e0e0] transition duration-200 ease-in-out hover:-translate-y-1.5 hover:shadow-[0_6px_12px_rgba(0,0,0,0.1)] flex flex-col items-center">
            <Image
              src="/images/kualitas.svg"
              alt="Kualitas Terkurasi"
              width={72}
              height={72}
              className="block mb-3 mx-auto"
            />
            <h3 className="text-base mb-1.5 font-semibold text-[#5ea3a3]">
              Kualitas Terkurasi
            </h3>
            <p className="text-[0.85rem] text-[#555] leading-snug">
              Kami berusaha memastikan deskripsi sesuai dengan kondisi barang.
            </p>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="flex items-center text-[1.4rem] text-[#333] mb-4 font-semibold border-l-4 border-[#5ea3a3] pl-3">
          Pertanyaan Umum (FAQ)
          <Image
            src="/images/faq.svg"
            alt="FAQ"
            width={64}
            height={64}
            className="mr-2"
          />
        </h2>
        <div className="border border-[#e0e0e0] rounded-lg overflow-hidden divide-y divide-[#e0e0e0]">
          {faqData.map((item, index) => {
            const isOpen = activeIndex === index;
            return (
              <div key={index}>
                <button
                  className={`w-full text-left p-4 text-[0.95rem] font-medium text-[#333] border-none outline-none cursor-pointer transition-colors duration-200 flex justify-between items-center hover:bg-[#f3f3f3] ${
                    isOpen ? "bg-[#f3f3f3]" : "bg-white"
                  }`}
                  onClick={() => toggleAccordion(index)}
                  aria-expanded={isOpen}
                >
                  {item.question}
                  <span className="text-[1.2rem] font-bold text-[#5ea3a3] transition-transform duration-300">
                    {isOpen ? "-" : "+"}
                  </span>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ease-out bg-[#fdfdfd] px-4 ${
                    isOpen ? "max-h-[250px]" : "max-h-0"
                  }`}
                  aria-hidden={!isOpen}
                >
                  <p className="text-[0.88rem] text-[#555] py-4 m-0">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="text-center mt-10 pt-6 border-t border-[#e0e0e0]">
        <p className="mb-4 text-[0.9rem] text-[#555]">
          Siap berburu harta karun atau memberi rumah baru untuk barang bekasmu?
        </p>
        <Link
          href="/products"
          className="inline-block bg-[#488b8f] text-white py-3 px-6 rounded-[25px] no-underline font-semibold text-[0.9rem] transition duration-200 hover:bg-[#3b7174] hover:scale-105"
        >
          Mulai Jelajahi Sekarang!
        </Link>
      </footer>
    </div>
  );
}
