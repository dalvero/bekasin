// app/api/admin/banner/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

const isSafeBannerUrl = (url: unknown): boolean => {
  if (url === undefined || url === null || url === "") return true;
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed);
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const banner = await prisma.banner.findUnique({ where: { id } });
    if (!banner) {
      return NextResponse.json(
        { error: "Banner tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json(banner);
  } catch (error) {
    console.error(`Error fetching banner ${id}:`, error);
    return NextResponse.json(
      { error: "Gagal mengambil data banner." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    if (
      data.imageUrl !== undefined &&
      (typeof data.imageUrl !== "string" || !data.imageUrl.trim())
    ) {
      return NextResponse.json(
        { error: "imageUrl tidak boleh kosong jika diupdate." },
        { status: 400 }
      );
    }

    if (!isSafeBannerUrl(data.linkUrl)) {
      return NextResponse.json(
        { error: "linkUrl harus diawali http://, https://, atau /." },
        { status: 400 }
      );
    }

    const updatedBanner = await prisma.banner.update({
      where: { id },
      data: {
        title:
          data.title !== undefined
            ? typeof data.title === "string"
              ? data.title.trim() || null
              : null
            : undefined,
        imageUrl:
          typeof data.imageUrl === "string" ? data.imageUrl.trim() : undefined,
        linkUrl:
          data.linkUrl !== undefined
            ? typeof data.linkUrl === "string"
              ? data.linkUrl.trim() || null
              : null
            : undefined,
        isActive:
          data.isActive !== undefined ? Boolean(data.isActive) : undefined,
      },
    });
    return NextResponse.json(updatedBanner);
  } catch (error: unknown) {
    console.error(`Error updating banner ${id}:`, error);
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json(
        { error: "Banner yang akan diupdate tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Gagal mengupdate data banner." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.banner.delete({ where: { id } });
    return NextResponse.json(
      { message: "Banner berhasil dihapus." },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error deleting banner ${id}:`, error);
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json(
        { error: "Banner yang akan dihapus tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menghapus data banner." },
      { status: 500 }
    );
  }
}
