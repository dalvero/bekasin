import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { messageId, reply } = await req.json();
    if (!messageId || typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json(
        { success: false, error: "messageId dan balasan wajib diisi." },
        { status: 400 }
      );
    }

    await prisma.csMessage.update({
      where: { id: messageId },
      data: {
        adminReply: reply.trim(),
        adminEmail: session.user.email || "admin",
        status: "REPLIED",
        repliedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Balasan berhasil dikirim",
    });
  } catch (error) {
    console.error("Admin Reply Error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mengirim balasan" },
      { status: 500 }
    );
  }
}
