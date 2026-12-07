// app/api/admin/seller-applications/[userId]/reject/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { SellerApplicationStatus } from "@prisma/client";

export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const adminUserId = session.user.id;
  const { userId: userToRejectId } = params;

  if (!userToRejectId) {
    return NextResponse.json({ error: "User ID diperlukan." }, { status: 400 });
  }

  try {
    const userToReject = await prisma.user.findUnique({
      where: { id: userToRejectId },
      select: { sellerApplicationStatus: true, email: true },
    });

    if (!userToReject) {
      return NextResponse.json(
        { error: "User tidak ditemukan." },
        { status: 404 }
      );
    }
    if (
      userToReject.sellerApplicationStatus !== SellerApplicationStatus.PENDING
    ) {
      return NextResponse.json(
        { error: "Aplikasi ini tidak dalam status pending." },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: userToRejectId },
      data: {
        sellerApplicationStatus: SellerApplicationStatus.REJECTED,
        sellerApplicationReviewedAt: new Date(),
        sellerApplicationReviewerId: adminUserId,
      },
    });

    // TODO:

    return NextResponse.json({
      message: `Pengajuan seller untuk ${userToReject.email} telah ditolak.`,
    });
  } catch (error) {
    console.error(
      `Error rejecting seller application for ${userToRejectId}:`,
      error
    );
    return NextResponse.json(
      { error: "Gagal menolak pengajuan seller." },
      { status: 500 }
    );
  }
}
