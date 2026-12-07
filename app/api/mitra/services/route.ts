// app/api/mitra/services/route.ts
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
      where: { userId: session.user.id },
    });

    if (!partner) {
      return NextResponse.json({ services: [] });
    }

    const services = await prisma.service.findMany({
      where: {
        partnerId: partner.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ services });
  } catch (error) {
    console.error("Error fetching services:", error);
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
          description: "Mitra Jasa Bekasin",
          location: "Indonesia",
          latitude: -6.2,
          longitude: 106.816666,
          businessName: user.name || "Mitra Jasa Bekasin",
          phoneNumber: user.phoneNumber || "0000000000",
          email: user.email || "",
          address: "Indonesia",
          expertise: [],
          status: "PENDING",
        },
      });
    }

    const { name, description, price } = await request.json();

    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi jasa wajib diisi." },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        name,
        description,
        price,
        partner: {
          connect: {
            id: partner.id,
          },
        },
      },
    });

    return NextResponse.json({ service });
  } catch (error) {
    console.error("Error creating service:", error);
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

    const { id: serviceId, name, description, price } = await request.json();

    if (!serviceId) {
      return NextResponse.json(
        { error: "Service ID is required for update" },
        { status: 400 }
      );
    }

    const partner = await prisma.partner.findUnique({
      where: { userId: session.user.id },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Partner profile not found. Cannot edit service." },
        { status: 403 }
      );
    }

    const existingService = await prisma.service.findFirst({
      where: {
        id: serviceId,
        partnerId: partner.id,
      },
    });

    if (!existingService) {
      return NextResponse.json(
        { error: "Service not found or you don't have permission to edit it" },
        { status: 404 }
      );
    }

    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi jasa wajib diisi." },
        { status: 400 }
      );
    }

    const service = await prisma.service.update({
      where: { id: serviceId },
      data: {
        name,
        description,
        price,
      },
    });

    return NextResponse.json({ service });
  } catch (error) {
    console.error("Error updating service:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
