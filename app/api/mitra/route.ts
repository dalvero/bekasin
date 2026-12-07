import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PartnerStatus } from "@prisma/client";

export async function GET() {
  try {
    const partners = await prisma.partner.findMany({
      where: {
        status: PartnerStatus.APPROVED,
        AND: [
          {
            latitude: {
              gte: -90,
              lte: 90,
              not: undefined,
            },
          },
          {
            longitude: {
              gte: -180,
              lte: 180,
              not: undefined,
            },
          },
        ],
      },
      select: {
        id: true,
        businessName: true,
        address: true,
        latitude: true,
        longitude: true,
        image: true,
        phoneNumber: true,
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

    const validPartners = partners.filter(
      (partner) =>
        typeof partner.latitude === "number" &&
        typeof partner.longitude === "number" &&
        !isNaN(partner.latitude) &&
        !isNaN(partner.longitude)
    );

    return NextResponse.json({
      partners: validPartners,
      message: `Ditemukan ${validPartners.length} mitra`,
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
