/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/kecamatan/[id]/page.tsx
"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import KecamatanHeader from "./components/KecamatanHeader";
import InfoUmumSection from "./components/InfoUmumSection";
import TokoSection from "./components/TokoSection";
import MitraSection from "./components/MitraSection";
import GaleriSection from "./components/GaleriSection";
import KecamatanLoading from "./loading";

export interface KecamatanDetailData {
  id: string;
  nama: string;
  kabupatenKota?: string | null;
  deskripsi?: string | null;
  sejarahSingkat?: string | null;
  luasWilayah?: number | null;
  jumlahPenduduk?: number | null;
  jumlahKelurahan?: number | null;
  jumlahDesa?: number | null;
  potensiUtama?: any;
  kantorAlamat?: string | null;
  kantorTelepon?: string | null;
  kantorEmail?: string | null;
  websiteResmi?: string | null;
  logoKecamatanUrl?: string | null;
  bannerKecamatanUrl?: string | null;
  galeriFotoUrls?: string[];
  totalTokoDiArea?: number;
  totalMitraDiArea?: number;
  kategoriProdukPopuler?: any;
}

export interface TokoDiKecamatan {
  id: string;
  storeName: string;
  userId: string;
  slug: string;
  logoUrl?: string | null;
  location?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface MitraDiKecamatan {
  id: string;
  businessName: string;
  image?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  expertise?: any;
}

export default function KecamatanDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const namaKecamatanEncoded = params.id;
  const namaKecamatanDecoded = decodeURIComponent(namaKecamatanEncoded);

  const [kecamatanDetail, setKecamatanDetail] =
    useState<KecamatanDetailData | null>(null);
  const [tokoList, setTokoList] = useState<TokoDiKecamatan[]>([]);
  const [mitraList, setMitraList] = useState<MitraDiKecamatan[]>([]);

  const [isLoadingDetail, setIsLoadingDetail] = useState(true);
  const [isLoadingToko, setIsLoadingToko] = useState(true);
  const [isLoadingMitra, setIsLoadingMitra] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!namaKecamatanEncoded) {
      setError("Nama kecamatan tidak valid.");
      setIsLoadingDetail(false);
      setIsLoadingToko(false);
      setIsLoadingMitra(false);
      return;
    }

    const fetchAllData = async () => {
      setIsLoadingDetail(true);
      setIsLoadingToko(true);
      setIsLoadingMitra(true);
      setError(null);

      let fetchedDetailData: KecamatanDetailData | null = null;

      try {
        console.log(
          `Fetching detail untuk kecamatan (encoded): ${namaKecamatanEncoded}`
        );
        const detailRes = await fetch(
          `/api/kecamatan-detail/${namaKecamatanEncoded}`
        );

        if (!detailRes.ok) {
          if (detailRes.status === 404) {
            setError(
              `Detail untuk Kecamatan "${namaKecamatanDecoded}" tidak ditemukan di database.`
            );
          } else {
            const errData = await detailRes.json().catch(() => ({}));
            throw new Error(
              `Gagal mengambil detail kecamatan (Status: ${detailRes.status}). ${errData.error || ""}`
            );
          }
        } else {
          fetchedDetailData = await detailRes.json();
          if (
            fetchedDetailData &&
            fetchedDetailData.potensiUtama &&
            typeof fetchedDetailData.potensiUtama === "string"
          ) {
            try {
              fetchedDetailData.potensiUtama = JSON.parse(
                fetchedDetailData.potensiUtama
              );
            } catch (e) {
              console.warn("Gagal parse potensiUtama:", e);
              fetchedDetailData.potensiUtama = [];
            }
          }
          if (
            fetchedDetailData &&
            fetchedDetailData.galeriFotoUrls &&
            typeof fetchedDetailData.galeriFotoUrls === "string"
          ) {
            try {
              fetchedDetailData.galeriFotoUrls = JSON.parse(
                fetchedDetailData.galeriFotoUrls
              );
            } catch (e) {
              console.warn("Gagal parse galeriFotoUrls:", e);
              fetchedDetailData.galeriFotoUrls = [];
            }
          }

          setKecamatanDetail(fetchedDetailData);
        }
      } catch (detailError) {
        console.error("Error fetching kecamatan detail:", detailError);
        setError((prev) =>
          prev
            ? `${prev}\n${detailError instanceof Error ? detailError.message : String(detailError)}`
            : detailError instanceof Error
              ? detailError.message
              : String(detailError)
        );
      } finally {
        setIsLoadingDetail(false);
      }
      try {
        console.log(
          `Fetching toko untuk kecamatan (encoded): ${namaKecamatanEncoded}`
        );
        const tokoRes = await fetch(
          `/api/kecamatan/${namaKecamatanEncoded}/toko`
        );
        if (!tokoRes.ok) {
          const errData = await tokoRes.json().catch(() => ({}));
          throw new Error(
            `Gagal mengambil data toko (Status: ${tokoRes.status}). ${errData.error || ""}`
          );
        }
        const tokoData: TokoDiKecamatan[] = await tokoRes.json();
        setTokoList(tokoData);
      } catch (tokoError) {
        console.error("Error fetching toko:", tokoError);
        setError((prev) =>
          prev ? `${prev}\n Gagal memuat toko.` : "Gagal memuat toko."
        );
        setTokoList([]);
      } finally {
        setIsLoadingToko(false);
      }
      try {
        console.log(
          `Fetching mitra untuk kecamatan (encoded): ${namaKecamatanEncoded}`
        );
        const mitraRes = await fetch(
          `/api/kecamatan/${namaKecamatanEncoded}/mitra`
        );
        if (!mitraRes.ok) {
          const errData = await mitraRes.json().catch(() => ({}));
          throw new Error(
            `Gagal mengambil data mitra (Status: ${mitraRes.status}). ${errData.error || ""}`
          );
        }
        const mitraData: MitraDiKecamatan[] = await mitraRes.json();
        setMitraList(mitraData);
      } catch (mitraError) {
        console.error("Error fetching mitra:", mitraError);
        setError((prev) =>
          prev ? `${prev}\n Gagal memuat mitra.` : "Gagal memuat mitra."
        );
        setMitraList([]);
      } finally {
        setIsLoadingMitra(false);
      }
    };

    fetchAllData();
  }, [namaKecamatanEncoded, namaKecamatanDecoded]);

  const bannerUntukHeader =
    kecamatanDetail?.bannerKecamatanUrl ||
    `/kecamatan/${namaKecamatanEncoded.toLowerCase().replace(/\s+/g, "_")}.jpg`;

  if (isLoadingDetail && isLoadingToko && isLoadingMitra) {
    return <KecamatanLoading />;
  }

  if (
    error &&
    !kecamatanDetail &&
    tokoList.length === 0 &&
    mitraList.length === 0
  ) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center bg-red-50 text-red-700 p-6 text-center">
        <h1 className="text-3xl font-bold mb-3">Oops!</h1>
        <p className="text-lg mb-6">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
        >
          Coba Muat Ulang Halaman
        </button>
      </div>
    );
  }
  if (!isLoadingDetail && !kecamatanDetail) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-semibold text-gray-700">
          Kecamatan Tidak Ditemukan
        </h1>
        <p className="text-gray-500 mt-2">
          Informasi untuk kecamatan &quot;{namaKecamatanDecoded}&quot; tidak
          dapat ditemukan.
        </p>
        <Link
          href="/"
          className="mt-6 px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <KecamatanHeader
        isLoading={isLoadingDetail}
        namaKecamatan={kecamatanDetail?.nama || namaKecamatanDecoded}
        kabupatenKota={kecamatanDetail?.kabupatenKota}
        bannerUrl={
          kecamatanDetail?.bannerKecamatanUrl ||
          `/kecamatan/${namaKecamatanEncoded.toLowerCase().replace(/\s+/g, "_")}.jpg`
        }
        logoUrl={kecamatanDetail?.logoKecamatanUrl}
      />

      <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <InfoUmumSection isLoading={isLoadingDetail} detail={kecamatanDetail} />

        <TokoSection
          isLoading={isLoadingToko}
          namaKecamatan={kecamatanDetail?.nama || namaKecamatanDecoded}
          tokoList={tokoList}
        />

        <MitraSection
          isLoading={isLoadingMitra}
          namaKecamatan={kecamatanDetail?.nama || namaKecamatanDecoded}
          mitraList={mitraList}
        />

        {kecamatanDetail?.galeriFotoUrls &&
          kecamatanDetail.galeriFotoUrls.length > 0 && (
            <GaleriSection
              isLoading={isLoadingDetail}
              namaKecamatan={kecamatanDetail.nama}
              fotoUrls={kecamatanDetail.galeriFotoUrls}
            />
          )}
      </main>
    </div>
  );
}
