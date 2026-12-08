import { NextResponse } from "next/server";
import bankSampah from "@/app/maps/json/bank-sampah.json";
import tpa from "@/app/maps/json/tpa.json";
import tpst3r from "@/app/maps/json/tpst3r.json";

interface GeoJSONFeature {
  type: string;
  properties: {
    id?: string;
    nama?: string;
    alamat?: string;
    desa?: string;
    kecamatan?: string;
    no?: number;
    lat_1?: number | string;
    long_1?: number | string;
    lat_2?: number | string;
    long_2?: number | string;
  };
  geometry: {
    type: string;
    coordinates: number[];
  };
}

export async function GET() {
  try {
    // Ubah fitur GeoJSON ke format lebih sederhana
    const transformFeatures = (features: GeoJSONFeature[], type: string) => {
      return features
        .map((feature) => {
          // Ambil koordinat dari properties
          let latitude = 0;
          let longitude = 0;

          // Coba lat_2/long_2 dulu karena biasanya berformat desimal
          if (feature.properties.lat_2 && feature.properties.long_2) {
            // Tangani format DMS untuk data TPST3R
            if (
              type === "TPST3R" &&
              typeof feature.properties.lat_2 === "string"
            ) {
              // Lewati format DMS, pakai lat_1/long_1 untuk TPST3R
              if (feature.properties.lat_1 && feature.properties.long_1) {
                latitude =
                  typeof feature.properties.lat_1 === "number"
                    ? feature.properties.lat_1
                    : parseFloat(feature.properties.lat_1);
                longitude =
                  typeof feature.properties.long_1 === "number"
                    ? feature.properties.long_1
                    : parseFloat(feature.properties.long_1);
              }
            } else {
              latitude =
                typeof feature.properties.lat_2 === "string"
                  ? parseFloat(feature.properties.lat_2)
                  : feature.properties.lat_2;
              longitude =
                typeof feature.properties.long_2 === "string"
                  ? parseFloat(feature.properties.long_2)
                  : feature.properties.long_2;
            }
          }
          // Fallback ke lat_1/long_1
          else if (feature.properties.lat_1 && feature.properties.long_1) {
            const lat1 =
              typeof feature.properties.lat_1 === "string"
                ? parseFloat(feature.properties.lat_1)
                : feature.properties.lat_1;
            const lng1 =
              typeof feature.properties.long_1 === "string"
                ? parseFloat(feature.properties.long_1)
                : feature.properties.long_1;

            // Perbaiki tanda koordinat agar bernilai negatif untuk Indonesia
            latitude = lat1 < 0 ? lat1 : -Math.abs(lat1);
            longitude = lng1;
          }
          // Fallback ke koordinat geometry
          else if (
            feature.geometry.coordinates &&
            feature.geometry.coordinates.length >= 2
          ) {
            longitude = feature.geometry.coordinates[0];
            latitude = feature.geometry.coordinates[1];
          }

          const fallbackLocation = [
            feature.properties.desa && `Desa ${feature.properties.desa}`,
            feature.properties.kecamatan && `Kec. ${feature.properties.kecamatan}`,
          ]
            .filter(Boolean)
            .join(", ");

          return {
            id:
              feature.properties.id ||
              feature.properties.no?.toString() ||
              Math.random().toString(36).substr(2, 9),
            name: feature.properties.nama || "Tidak ada nama",
            address:
              feature.properties.alamat ||
              fallbackLocation ||
              "Kabupaten Malang",
            type: type,
            latitude: latitude,
            longitude: longitude,
          };
        })
        .filter((item) => {
          // Saring koordinat yang tidak valid
          return (
            item.latitude !== 0 &&
            item.longitude !== 0 &&
            !isNaN(item.latitude) &&
            !isNaN(item.longitude)
          );
        });
    };

    const facilities = {
      bankSampah: transformFeatures(bankSampah.features, "Bank Sampah"),
      tpa: transformFeatures(tpa.features, "TPA"),
      tpst3r: transformFeatures(tpst3r.features, "TPST3R"),
    };

    const totalFacilities =
      facilities.bankSampah.length +
      facilities.tpa.length +
      facilities.tpst3r.length;

    if (totalFacilities === 0) {
      return NextResponse.json(
        {
          facilities: [],
          message: "Belum ada fasilitas yang tersedia di peta",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      facilities,
      message: `Ditemukan ${totalFacilities} fasilitas pengelolaan sampah`,
    });
  } catch (error) {
    console.error("Error fetching waste facilities:", error);
    return NextResponse.json(
      {
        error: "Gagal memuat data fasilitas",
        message: "Terjadi kesalahan saat memuat data fasilitas",
      },
      { status: 500 }
    );
  }
}
