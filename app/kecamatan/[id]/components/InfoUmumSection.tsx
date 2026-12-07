// app/kecamatan/[id]/components/InfoUmumSection.tsx
"use client";

import React from "react";
import {
  FiFileText,
  FiMapPin,
  FiUsers,
  FiBriefcase,
  FiGlobe,
  FiPhone,
  FiMail,
  FiThumbsUp,
  FiAward,
} from "react-icons/fi";
import InfoStatistikCard from "@/app/components/ui/InfoStatistikCard";
import { KecamatanDetailData } from "../page";

interface InfoUmumSectionProps {
  isLoading: boolean;
  detail: KecamatanDetailData | null;
}

export default function InfoUmumSection({
  isLoading,
  detail,
}: InfoUmumSectionProps) {
  if (isLoading) {
    return (
      <section className="mb-8 p-6 bg-white rounded-xl shadow-lg animate-pulse">
        <div className="h-8 w-1/3 bg-slate-300 rounded mb-6"></div>
        <div className="h-4 w-full bg-slate-200 rounded mb-2"></div>
        <div className="h-4 w-5/6 bg-slate-200 rounded mb-6"></div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-slate-200 p-4 rounded-lg shadow h-24">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-full bg-slate-300 w-12 h-12"></div>
                <div>
                  <div className="h-3 w-20 bg-slate-300 rounded mb-1"></div>
                  <div className="h-5 w-16 bg-slate-300 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="h-6 w-1/4 bg-slate-300 rounded mb-3 mt-6"></div>
        <div className="flex flex-wrap gap-2">
          <div className="h-6 w-24 bg-slate-200 rounded-full"></div>
          <div className="h-6 w-28 bg-slate-200 rounded-full"></div>
          <div className="h-6 w-20 bg-slate-200 rounded-full"></div>
        </div>
      </section>
    );
  }

  if (!detail) {
    return (
      <section className="mb-8 p-6 bg-white rounded-xl shadow-lg text-center text-gray-500">
        Informasi umum untuk kecamatan ini tidak tersedia.
      </section>
    );
  }

  return (
    <section className="mb-8 p-4 sm:p-6 bg-white rounded-xl shadow-lg">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center">
        <FiFileText className="mr-3 text-teal-600 w-6 h-6 sm:w-7 sm:h-7" />{" "}
        Informasi Umum
      </h2>

      {detail.deskripsi && (
        <p className="text-gray-700 mb-6 leading-relaxed text-sm sm:text-base">
          {detail.deskripsi}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {detail.jumlahKelurahan !== null &&
          detail.jumlahKelurahan !== undefined && (
            <InfoStatistikCard
              title="Kelurahan"
              value={detail.jumlahKelurahan}
              icon={<FiMapPin className="text-blue-500 w-5 h-5" />}
              iconBgColor="bg-blue-100"
            />
          )}
        {detail.jumlahDesa !== null && detail.jumlahDesa !== undefined && (
          <InfoStatistikCard
            title="Desa"
            value={detail.jumlahDesa}
            icon={<FiMapPin className="text-green-500 w-5 h-5" />}
            iconBgColor="bg-green-100"
          />
        )}
        {detail.luasWilayah && (
          <InfoStatistikCard
            title="Luas Wilayah"
            value={`${detail.luasWilayah.toLocaleString("id-ID")} km²`}
            icon={<FiBriefcase className="text-purple-500 w-5 h-5" />}
            iconBgColor="bg-purple-100"
          />
        )}
        {detail.jumlahPenduduk && (
          <InfoStatistikCard
            title="Jumlah Penduduk"
            value={detail.jumlahPenduduk.toLocaleString("id-ID")}
            icon={<FiUsers className="text-orange-500 w-5 h-5" />}
            iconBgColor="bg-orange-100"
          />
        )}
        {detail.websiteResmi && (
          <InfoStatistikCard
            title="Website Resmi"
            value={
              <a
                href={detail.websiteResmi}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-600 hover:underline text-sm break-all max-w-full overflow-hidden"
                title={detail.websiteResmi}
              >
                {detail.websiteResmi.replace(/^https?:\/\//, "")}
              </a>
            }
            icon={<FiGlobe className="text-indigo-500 w-5 h-5" />}
            iconBgColor="bg-indigo-100"
          />
        )}
        {detail.kantorTelepon && (
          <InfoStatistikCard
            title="Telepon Kantor"
            value={detail.kantorTelepon}
            icon={<FiPhone className="text-red-500 w-5 h-5" />}
            iconBgColor="bg-red-100"
          />
        )}
      </div>

      {detail.potensiUtama &&
        (Array.isArray(detail.potensiUtama)
          ? detail.potensiUtama.length > 0
          : Object.keys(detail.potensiUtama).length > 0) && (
          <div className="mb-6">
            <h3 className="text-md sm:text-lg font-semibold text-gray-700 mb-2 flex items-center">
              <FiThumbsUp className="mr-2 text-yellow-500 w-5 h-5" /> Potensi
              Utama:
            </h3>
            {Array.isArray(detail.potensiUtama) ? (
              <div className="flex flex-wrap gap-2">
                {(detail.potensiUtama as string[]).map((potensi, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full shadow-sm"
                  >
                    {potensi}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-sm">
                {JSON.stringify(detail.potensiUtama)}
              </p>
            )}
          </div>
        )}

      {detail.sejarahSingkat && (
        <div className="mb-6">
          <h3 className="text-md sm:text-lg font-semibold text-gray-700 mb-2 flex items-center">
            <FiAward className="mr-2 text-amber-600 w-5 h-5" /> Sejarah Singkat:
          </h3>
          <p className="text-gray-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {detail.sejarahSingkat}
          </p>
        </div>
      )}

      {(detail.kantorAlamat || detail.kantorEmail) && (
        <div className="mt-6 border-t border-gray-200 pt-6">
          <h3 className="text-md sm:text-lg font-semibold text-gray-700 mb-3">
            Kontak Kecamatan:
          </h3>
          {detail.kantorAlamat && (
            <p className="text-sm text-gray-600 mb-1.5 flex items-start">
              <FiMapPin className="w-4 h-4 mr-2 mt-0.5 text-gray-500 flex-shrink-0" />
              {detail.kantorAlamat}
            </p>
          )}
          {detail.kantorEmail && (
            <p className="text-sm text-gray-600 flex items-center">
              <FiMail className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
              <a
                href={`mailto:${detail.kantorEmail}`}
                className="hover:underline break-all"
              >
                {detail.kantorEmail}
              </a>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
