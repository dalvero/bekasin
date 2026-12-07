// app/api/mystore/materials/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const storeOffers = await prisma.storeOffer.findMany({
      where: {
        sellerId: session.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ materials: storeOffers });
  } catch (error) {
    console.error("Error fetching store offers:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, description, quantity, unit, imageUrls } =
      await request.json();

    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi penawaran material wajib diisi." },
        { status: 400 }
      );
    }

    const newStoreOffer = await prisma.storeOffer.create({
      data: {
        name,
        description,
        quantity,
        unit,
        imageUrls: imageUrls || [],
        sellerId: session.user.id,
      },
    });

    return NextResponse.json({ material: newStoreOffer });
  } catch (error) {
    console.error("Error creating store offer:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      id: storeOfferId,
      name,
      description,
      quantity,
      unit,
      imageUrls /* field lain */,
    } = await request.json();

    if (!storeOfferId) {
      return NextResponse.json(
        { error: "ID Penawaran Material diperlukan untuk update" },
        { status: 400 }
      );
    }
    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi penawaran material wajib diisi." },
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
            "Penawaran material tidak ditemukan atau Anda tidak memiliki izin untuk mengeditnya",
        },
        { status: 404 }
      );
    }

    const updatedStoreOffer = await prisma.storeOffer.update({
      where: { id: storeOfferId },
      data: {
        name,
        description,
        quantity,
        unit,
        imageUrls: imageUrls || existingStoreOffer.imageUrls,
      },
    });

    return NextResponse.json({ material: updatedStoreOffer });
  } catch (error) {
    console.error("Error updating store offer:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
