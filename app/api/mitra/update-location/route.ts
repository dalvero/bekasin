import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { latitude, longitude } = await request.json();

    if (!latitude || !longitude) {
      return NextResponse.json(
        { error: "Latitude dan longitude harus diisi" },
        { status: 400 }
      );
    }

    const partner = await prisma.partner.update({
      where: {
        userId: session.user.id,
      },
      data: {
        latitude: latitude,
        longitude: longitude,
      },
    });

    return NextResponse.json({
      message: "Lokasi berhasil diperbarui",
      partner,
    });
  } catch (error) {
    console.error("Error updating partner location:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui lokasi" },
      { status: 500 }
    );
  }
}
