import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    await prisma.csMessage.deleteMany({
      where: { userId: session.user.id },
    });

    return NextResponse.json({
      success: true,
      message: "Chat berhasil dihapus",
    });
  } catch (error) {
    console.error("Delete chat error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menghapus chat" },
      { status: 500 }
    );
  }
}
