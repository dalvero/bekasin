import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

const MAX_MESSAGE_LENGTH = 1000;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          error: `Pesan harus antara 1 sampai ${MAX_MESSAGE_LENGTH} karakter.`,
        },
        { status: 400 }
      );
    }

    await prisma.csMessage.create({
      data: {
        message,
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Pesan berhasil diterima",
    });
  } catch (error) {
    console.error("CS Chat Error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memproses pesan" },
      { status: 500 }
    );
  }
}
