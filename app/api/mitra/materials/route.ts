// app/api/mitra/materials/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { User } from "@prisma/client";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const partner = await prisma.partner.findUnique({
      where: {
        userId: session.user.id,
      },
    });

    if (!partner) {
      return NextResponse.json({ materials: [] });
    }
    const materials = await prisma.materialNeed.findMany({
      where: {
        partnerId: partner.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ materials });
  } catch (error) {
    console.error("Error fetching materials:", error);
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
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let partner = await prisma.partner.findUnique({
      where: { userId: session.user.id },
    });

    if (!partner) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
      });

      if (!user) {
        return NextResponse.json(
          { error: "User data not found for partner creation" },
          { status: 404 }
        );
      }

      partner = await prisma.partner.create({
        data: {
          userId: session.user.id,
          description: "Mitra Bekasin",
          location: "Indonesia",
          latitude: -6.2,
          longitude: 106.816666,
          businessName: user.name || "Mitra Bekasin",
          phoneNumber: user.phoneNumber || "0000000000",
          email: user.email || "",
          address: "Indonesia",
          expertise: [],
          status: "PENDING",
        },
      });
    }

    const { name, description, quantity, unit } = await request.json();

    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi material wajib diisi." },
        { status: 400 }
      );
    }

    const material = await prisma.materialNeed.create({
      data: {
        name,
        description,
        quantity,
        unit,
        partner: {
          connect: {
            id: partner.id,
          },
        },
      },
    });

    return NextResponse.json({ material });
  } catch (error) {
    console.error("Error creating material:", error);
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
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      id: materialId,
      name,
      description,
      quantity,
      unit,
    } = await request.json();

    if (!materialId) {
      return NextResponse.json(
        { error: "Material ID is required for update" },
        { status: 400 }
      );
    }
    const partner = await prisma.partner.findUnique({
      where: { userId: session.user.id },
    });

    if (!partner) {
      return NextResponse.json({ error: "Partner not found" }, { status: 403 });
    }

    const existingMaterial = await prisma.materialNeed.findFirst({
      where: {
        id: materialId,
        partnerId: partner.id,
      },
    });

    if (!existingMaterial) {
      return NextResponse.json(
        { error: "Material not found or you don't have permission to edit it" },
        { status: 404 }
      );
    }

    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi material wajib diisi." },
        { status: 400 }
      );
    }

    const material = await prisma.materialNeed.update({
      where: { id: materialId },
      data: {
        name,
        description,
        quantity,
        unit,
      },
    });

    return NextResponse.json({ material });
  } catch (error) {
    console.error("Error updating material:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
