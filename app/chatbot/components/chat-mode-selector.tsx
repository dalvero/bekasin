"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Bot,
  MessageCircle,
  CheckCircle,
  Send,
  Search,
  HelpCircle,
  Home,
  MessageSquare,
} from "lucide-react";

interface ChatModeSelectorProps {
  onSelectMode: (mode: "chatbot" | "cs") => void;
  userName: string;
}

const HELP_ITEMS = [
  {
    q: "Bagaimana cara memesan barang?",
    a: "Pilih produk → Tambah ke Keranjang → Checkout dan pilih metode bayar.",
  },
  {
    q: "Metode pembayaran apa saja?",
    a: "Mendukung QRIS, E-Wallet (GoPay/DANA/ShopeePay), Transfer Bank/VA, dan COD.",
  },
  {
    q: "Berapa lama pengiriman?",
    a: "Dalam kota ±1 hari, satu provinsi 1–2 hari, luar provinsi 2–5 hari.",
  },
  {
    q: "Butuh bantuan lebih lanjut?",
    a: "Buka tab Messages untuk kirim pesan langsung ke tim CS.",
  },
];

const ChatModeSelector: React.FC<ChatModeSelectorProps> = ({
  onSelectMode,
  userName,
}) => {
  const [activeTab, setActiveTab] = useState<"home" | "help">("home");

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full bg-gray-100">
      {/* Bagian Atas - Gelap */}
      <div className="bg-teal-900 text-white px-4 pt-4 pb-8 flex-shrink-0">
        <div className="mb-3">
          <Image
            src="/images/bekasin.ai.png"
            alt="Bekasin Logo"
            width={112}
            height={28}
            className="h-6 w-auto"
          />
        </div>

        <h3 className="text-base font-semibold leading-snug">
          {activeTab === "home" ? "Butuh bantuan?" : "Pusat Bantuan"}
        </h3>
        <p className="text-xs text-teal-100/90 mt-0.5">
          {activeTab === "home"
            ? "Bagaimana kami bisa membantumu?"
            : "Jawaban cepat seputar Bekasin"}
        </p>
      </div>

      {/* Bagian Tengah - Scrollable */}
      <div className="flex-1 min-h-0 px-3.5 pb-3 -mt-5 space-y-2.5 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {activeTab === "home" ? (
          <>
            <div className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 shadow-sm flex items-center gap-2.5">
              <CheckCircle className="text-teal-600 shrink-0" size={18} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">
                  Halo, {userName}!
                </p>
                <p className="text-xs text-gray-500">
                  Pilih layanan yang Anda butuhkan:
                </p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-2.5 space-y-2 shadow-sm">
              <button
                type="button"
                onClick={() => onSelectMode("cs")}
                className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50 hover:bg-teal-50 border border-gray-100 hover:border-teal-200 rounded-lg text-xs font-medium text-gray-800 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle size={16} className="text-teal-700" />
                  Send us a message
                </span>
                <Send size={13} className="text-teal-600" />
              </button>

              <button
                type="button"
                onClick={() => onSelectMode("chatbot")}
                className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50 hover:bg-teal-50 border border-gray-100 hover:border-teal-200 rounded-lg text-xs font-medium text-gray-800 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Bot size={16} className="text-teal-700" />
                  Chatbot AI
                </span>
                <Search size={13} className="text-teal-600" />
              </button>
            </div>
          </>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl p-3 space-y-2.5 shadow-sm">
            {HELP_ITEMS.map((item) => (
              <div
                key={item.q}
                className="pb-2 border-b border-gray-100 last:border-b-0 last:pb-0"
              >
                <p className="text-xs font-semibold text-gray-800">{item.q}</p>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Navigasi Bawah - Selalu di dasar popup */}
      <div className="bg-white border-t border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-around py-2">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className={`flex flex-col items-center gap-0.5 transition-colors ${
              activeTab === "home"
                ? "text-teal-700"
                : "text-gray-400 hover:text-teal-700"
            }`}
          >
            <Home size={16} />
            <span className="text-[11px] font-medium">Home</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectMode("cs")}
            className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-teal-700 transition-colors"
          >
            <MessageSquare size={16} />
            <span className="text-[11px]">Messages</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("help")}
            className={`flex flex-col items-center gap-0.5 transition-colors ${
              activeTab === "help"
                ? "text-teal-700"
                : "text-gray-400 hover:text-teal-700"
            }`}
          >
            <HelpCircle size={16} />
            <span className="text-[11px] font-medium">Help</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatModeSelector;
