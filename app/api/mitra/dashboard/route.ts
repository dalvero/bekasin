import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Anda harus login terlebih dahulu" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    const partner = await prisma.partner.findUnique({
      where: { userId: user.id },
      include: {
        works: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    } satisfies Prisma.PartnerFindUniqueArgs);

    if (!partner) {
      return NextResponse.json(
        { error: "Anda belum terdaftar sebagai mitra" },
        { status: 404 }
      );
    }

    return NextResponse.json({ partner });
  } catch (error) {
    console.error("Error fetching partner dashboard:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat data dashboard" },
      { status: 500 }
    );
  }
}
