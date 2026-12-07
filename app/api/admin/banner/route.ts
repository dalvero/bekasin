// app/api/admin/banner/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { getAuthSession } from "@/lib/auth";

const isSafeBannerUrl = (url: unknown): boolean => {
  if (url === undefined || url === null || url === "") return true;
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("/") ||
    /^https?:\/\//i.test(trimmed)
  );
};

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const isActiveFilter = searchParams.get("isActive");

    const whereCondition: Prisma.BannerWhereInput = {};
    if (isActiveFilter !== null) {
      whereCondition.isActive = isActiveFilter === "true";
    }

    const banners = await prisma.banner.findMany({
      where: whereCondition,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(banners);
  } catch (error) {
    console.error("Error fetching banners:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data banner." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    if (typeof data.imageUrl !== "string" || !data.imageUrl.trim()) {
      return NextResponse.json(
        { error: "imageUrl wajib diisi." },
        { status: 400 }
      );
    }

    if (!isSafeBannerUrl(data.linkUrl)) {
      return NextResponse.json(
        { error: "linkUrl harus diawali http://, https://, atau /." },
        { status: 400 }
      );
    }

    const newBanner = await prisma.banner.create({
      data: {
        title: typeof data.title === "string" ? data.title.trim() || null : null,
        imageUrl: data.imageUrl.trim(),
        linkUrl:
          typeof data.linkUrl === "string" ? data.linkUrl.trim() || null : null,
        isActive: data.isActive === undefined ? false : Boolean(data.isActive),
      },
    });
    return NextResponse.json(newBanner, { status: 201 });
  } catch (error) {
    console.error("Error creating banner:", error);
    return NextResponse.json(
      { error: "Gagal membuat data banner." },
      { status: 500 }
    );
  }
}
