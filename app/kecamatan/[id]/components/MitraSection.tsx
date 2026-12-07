/* eslint-disable @typescript-eslint/no-unused-vars */
// app/kecamatan/[id]/components/MitraSection.tsx
"use client";

import React from "react";
import { FaHandshake } from "react-icons/fa";
import MitraItemCard from "@/app/components/ui/MitraItemCard";
import { MitraDiKecamatan } from "../page";
import { FiLoader } from "react-icons/fi";

interface MitraSectionProps {
  isLoading: boolean;
  namaKecamatan: string;
  mitraList: MitraDiKecamatan[];
}

export default function MitraSection({
  isLoading,
  namaKecamatan,
  mitraList,
}: MitraSectionProps) {
  return (
    <section className="mb-8 sm:mb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 flex items-center">
          <FaHandshake className="mr-3 text-emerald-600 w-6 h-6 sm:w-7 sm:h-7" />{" "}
          Mitra & Pengrajin di Kec. {namaKecamatan}
        </h2>
        {!isLoading && (
          <span className="mt-1 sm:mt-0 px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full self-start sm:self-center">
            {mitraList.length} Mitra Ditemukan
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white p-4 rounded-lg shadow h-36">
              {" "}
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-md bg-slate-300"></div>
                <div className="h-5 w-3/4 bg-slate-300 rounded"></div>
              </div>
              <div className="h-3 w-full bg-slate-200 rounded mt-2"></div>
              <div className="h-3 w-5/6 bg-slate-200 rounded mt-1.5"></div>
              <div className="h-3 w-4/6 bg-slate-200 rounded mt-1.5"></div>
            </div>
          ))}
        </div>
      ) : mitraList.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {mitraList.map((mitra) => (
            <MitraItemCard key={mitra.id} mitra={mitra} />
          ))}
        </div>
      ) : (
        <div className="text-center py-8 px-4 bg-white rounded-lg shadow">
          <FaHandshake className="mx-auto text-4xl text-gray-400 mb-3" />
          <p className="text-gray-600">
            Belum ada mitra atau pengrajin yang terdaftar di area Kecamatan{" "}
            {namaKecamatan}.
          </p>
        </div>
      )}
    </section>
  );
}
