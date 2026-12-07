// app/faq/page.tsx
"use client";

import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";

interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

const faqData: FaqItem[] = [
  {
    id: 1,
    question: "Apa itu Bekasin?",
    answer:
      "Bekasin adalah platform e-commerce yang didedikasikan untuk jual beli barang bekas berkualitas. Kami menghubungkan penjual dan pembeli dalam ekosistem yang mendukung ekonomi sirkular dan gaya hidup berkelanjutan.",
  },
  {
    id: 2,
    question: "Bagaimana cara menjadi penjual di Bekasin?",
    answer:
      "Mudah! Setelah mendaftar sebagai pengguna, Anda bisa mengajukan diri untuk menjadi penjual melalui halaman 'Daftar sebagai Seller'. Tim kami akan mereview aplikasi Anda, dan jika disetujui, Anda bisa langsung mulai berjualan melalui dashboard penjual.",
  },
  {
    id: 3,
    question: "Apakah barang yang dijual terjamin kualitasnya?",
    answer:
      "Kami mendorong semua penjual untuk mendeskripsikan kondisi barang secara jujur dan transparan. Pembeli dapat melihat rating toko dan ulasan produk untuk membantu membuat keputusan. Kami juga memiliki sistem approval untuk penjual untuk menjaga kualitas platform.",
  },
  {
    id: 4,
    question: "Metode pembayaran apa saja yang tersedia?",
    answer:
      "Untuk saat ini, kami mendukung alur transaksi yang disepakati langsung antara pembeli dan penjual (misalnya COD atau transfer langsung). Kami sedang mengembangkan integrasi payment gateway untuk menyediakan lebih banyak pilihan pembayaran yang aman dan otomatis.",
  },
  {
    id: 5,
    question: "Bagaimana cara kerja fitur peta di Bekasin?",
    answer:
      "Fitur peta (GIS) kami memungkinkan Anda untuk melihat sebaran lokasi penjual. Ini sangat berguna untuk menemukan penjual terdekat, memudahkan proses Cash on Delivery (COD), dan mendukung ekonomi lokal di sekitar Anda.",
  },
  {
    id: 6,
    question: "Bagaimana jika ada masalah dengan pesanan saya?",
    answer:
      "Kami menyarankan pembeli dan penjual untuk berkomunikasi terlebih dahulu. Jika masalah tidak terselesaikan, Anda dapat menghubungi tim support kami melalui halaman 'Hubungi Kami'. Kami akan berusaha membantu mediasi.",
  },
];

const AccordionItem = ({
  item,
  isOpen,
  onClick,
}: {
  item: FaqItem;
  isOpen: boolean;
  onClick: () => void;
}) => (
  <div className="border-b border-gray-200 py-4">
    <button
      onClick={onClick}
      className="w-full flex justify-between items-center text-left text-gray-800 focus:outline-none"
      aria-expanded={isOpen}
    >
      <span className="text-md font-semibold">{item.question}</span>
      <FiChevronDown
        className={`w-5 h-5 text-gray-500 transform transition-transform duration-300 ${isOpen ? "rotate-180" : "rotate-0"}`}
      />
    </button>
    <div
      className={`overflow-hidden transition-all duration-300 ease-in-out ${
        isOpen ? "max-h-screen mt-4" : "max-h-0"
      }`}
    >
      <p className="text-gray-600 text-sm leading-relaxed">{item.answer}</p>
    </div>
  </div>
);

export default function FAQPage() {
  const [openId, setOpenId] = useState<number | null>(null);

  const handleToggle = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12 sm:py-16 mt-14">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Pertanyaan yang Sering Diajukan (FAQ)
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-md text-gray-500">
            Punya pertanyaan? Kami punya jawabannya. Temukan informasi yang Anda
            butuhkan di bawah ini.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
          {faqData.map((item) => (
            <AccordionItem
              key={item.id}
              item={item}
              isOpen={openId === item.id}
              onClick={() => handleToggle(item.id)}
            />
          ))}
        </div>

        <div className="mt-10 text-center text-sm text-gray-600">
          <p>Tidak menemukan jawaban yang Anda cari?</p>
          <a
            href="/contact"
            className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
          >
            Hubungi tim support kami
          </a>
        </div>
      </div>
    </div>
  );
}
