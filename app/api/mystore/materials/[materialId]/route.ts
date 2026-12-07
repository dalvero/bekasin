// app/api/mystore/materials/[materialId]/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function DELETE(
  request: Request,
  { params }: { params: { materialId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { materialId: storeOfferId } = params;

    if (!storeOfferId) {
      return NextResponse.json(
        { error: "ID Penawaran Material diperlukan" },
        { status: 400 }
      );
    }

    const existingStoreOffer = await prisma.storeOffer.findFirst({
      where: {
        id: storeOfferId,
        sellerId: session.user.id,
      },
    });

    if (!existingStoreOffer) {
      return NextResponse.json(
        {
          error:
            "Penawaran material tidak ditemukan atau Anda tidak memiliki izin untuk menghapusnya",
        },
        { status: 404 }
      );
    }

    if (
      existingStoreOffer.imageUrls &&
      existingStoreOffer.imageUrls.length > 0
    ) {
    }

    await prisma.storeOffer.delete({
      where: { id: storeOfferId },
    });

    return NextResponse.json({
      success: true,
      message: "Penawaran material berhasil dihapus",
    });
  } catch (error) {
    console.error("Error deleting store offer:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
