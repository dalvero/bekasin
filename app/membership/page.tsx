// app/membership/page.tsx
"use client";

import { NextPage } from "next";
import Head from "next/head";
import { FiStar, FiZap, FiTruck, FiAward, FiLoader } from "react-icons/fi";
import Link from "next/link";

const MembershipPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Keanggotaan Premium - Bekasin</title>
        <meta
          name="description"
          content="Tingkatkan pengalaman jual beli Anda dengan menjadi anggota premium Bekasin."
        />
      </Head>

      <div className="bg-gradient-to-b w-full from-gray-900 via-gray-800 to-gray-900 text-white min-h-screen mt-20 pt-10 pb-12">
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FiStar className="mx-auto h-16 w-16 text-yellow-400 mb-4 animate-pulse" />

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-yellow-500 mb-4">
            Bekasin Premium
          </h1>

          <p className="max-w-2xl mx-auto text-lg text-gray-300 mb-12">
            Fitur eksklusif untuk pengalaman jual beli yang lebih maksimal.
          </p>

          <div className="max-w-4xl mx-auto p-8 bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-yellow-500/30">
            <FiLoader className="mx-auto h-12 w-12 text-yellow-400 mb-5 animate-spin" />

            <h2 className="text-2xl font-bold text-yellow-400 mb-3">
              Segera Hadir!
            </h2>

            <p className="text-gray-300 max-w-2xl mx-auto mb-8">
              Kami sedang mempersiapkan program keanggotaan eksklusif untuk
              Anda! Nantikan berbagai keuntungan menarik yang akan segera kami
              luncurkan.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10 text-left">
              <div className="flex items-start p-4 bg-gray-700/30 rounded-lg">
                <FiZap className="h-5 w-5 text-yellow-500 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-200 text-sm">
                  Akses lebih awal ke produk-produk pilihan
                </span>
              </div>
              <div className="flex items-start p-4 bg-gray-700/30 rounded-lg">
                <FiTruck className="h-5 w-5 text-yellow-500 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-200 text-sm">
                  Voucher gratis ongkir setiap bulan
                </span>
              </div>
              <div className="flex items-start p-4 bg-gray-700/30 rounded-lg">
                <FiAward className="h-5 w-5 text-yellow-500 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-200 text-sm">
                  Badge premium di profil Anda
                </span>
              </div>
            </div>

            <div className="max-w-md mx-auto">
              <p className="text-sm text-gray-400 mb-4">
                Jadilah yang pertama tahu saat fitur ini diluncurkan!
              </p>
              <form className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Masukkan email Anda"
                  className="flex-1 px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-yellow-500 text-gray-900 font-semibold rounded-lg hover:bg-yellow-400 transition-colors shadow-lg whitespace-nowrap"
                >
                  Beritahu Saya
                </button>
              </form>
            </div>
          </div>

          <div className="mt-12">
            <Link
              href="/"
              className="text-sm font-medium text-gray-300 hover:text-white hover:underline transition-colors"
            >
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default MembershipPage;
