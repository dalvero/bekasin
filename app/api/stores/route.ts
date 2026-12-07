// app/api/stores/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const stores = await prisma.storeProfile.findMany({
      where: {
        AND: [
          {
            latitude: {
              not: null,
            },
          },
          {
            longitude: {
              not: null,
            },
          },
        ],
      },
      select: {
        id: true,
        userId: true,
        logoUrl: true,
        storeName: true,
        location: true,
        latitude: true,
        longitude: true,
      },
    });

    if (stores.length === 0) {
      return NextResponse.json(
        {
          stores: [],
          message: "Belum ada toko yang tersedia di peta",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      stores,
      message: `Ditemukan ${stores.length} toko`,
    });
  } catch (error) {
    console.error("Error fetching stores:", error);
    return NextResponse.json(
      {
        error: "Gagal memuat data toko",
        message: "Terjadi kesalahan saat memuat data toko",
      },
      { status: 500 }
    );
  }
}
