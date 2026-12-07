// app/api/mitra/materials/[id]/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const materialId = params.id;

    if (!materialId) {
      return NextResponse.json(
        { error: "Material ID is required" },
        { status: 400 }
      );
    }

    const partner = await prisma.partner.findUnique({
      where: { userId: session.user.id },
    });

    if (!partner) {
      return NextResponse.json(
        {
          error:
            "Partner profile not found for this user. Cannot verify material ownership.",
        },
        { status: 403 }
      );
    }

    const existingMaterial = await prisma.materialNeed.findFirst({
      where: {
        id: materialId,
        partnerId: partner.id,
      },
    });

    if (!existingMaterial) {
      return NextResponse.json(
        {
          error: "Material not found or you don't have permission to delete it",
        },
        { status: 404 }
      );
    }

    await prisma.materialNeed.delete({
      where: { id: materialId },
    });

    return NextResponse.json(
      { message: "Material deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting material:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
