// app/api/banners/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const banners = await prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        imageUrl: true,
        linkUrl: true,
        isActive: true,
      },
    });
    return NextResponse.json(banners);
  } catch (error) {
    console.error("Error fetching public banners:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data banner." },
      { status: 500 }
    );
  }
}
