import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const partners = await prisma.partner.findMany({
      where: {
        AND: [
          {
            latitude: {
              not: {
                equals: 0,
              },
            },
          },
          {
            longitude: {
              not: {
                equals: 0,
              },
            },
          },
        ],
      },
      select: {
        id: true,
        image: true,
        expertise: true,
        businessName: true,
        address: true,
        latitude: true,
        longitude: true,
      },
    });

    if (partners.length === 0) {
      return NextResponse.json(
        {
          partners: [],
          message: "Belum ada mitra yang tersedia di peta",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      partners,
      message: `Ditemukan ${partners.length} mitra`,
    });
  } catch (error) {
    console.error("Error fetching partners:", error);
    return NextResponse.json(
      {
        error: "Gagal memuat data mitra",
        message: "Terjadi kesalahan saat memuat data mitra",
      },
      { status: 500 }
    );
  }
}
