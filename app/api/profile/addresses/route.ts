import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const addresses = await prisma.address.findMany({
      where: {
        userEmail: session.user.email,
      },
      orderBy: [
        {
          isPrimary: "desc",
        },
        {
          createdAt: "desc",
        },
      ],
    });

    return NextResponse.json({ addresses });
  } catch (error) {
    console.error("Error fetching addresses:", error);
    return NextResponse.json(
      { error: "Failed to fetch addresses" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    const requiredFields = [
      "label",
      "recipientName",
      "phoneNumber",
      "fullAddress",
      "city",
      "province",
      "postalCode",
    ];
    const missingFields = requiredFields.filter((field) => !data[field]);

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    const addressCount = await prisma.address.count({
      where: {
        userEmail: session.user.email,
      },
    });

    if (data.isPrimary && addressCount > 0) {
      await prisma.address.updateMany({
        where: {
          userEmail: session.user.email,
        },
        data: {
          isPrimary: false,
        },
      });
    }

    const address = await prisma.address.create({
      data: {
        label: data.label,
        recipientName: data.recipientName,
        phoneNumber: data.phoneNumber,
        fullAddress: data.fullAddress,
        city: data.city,
        province: data.province,
        postalCode: data.postalCode,
        userEmail: session.user.email,
        isPrimary: addressCount === 0 || data.isPrimary === true,
      },
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    console.error("Error creating address:", error);
    return NextResponse.json(
      { error: "Failed to create address" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const { id, ...updateData } = data;

    if (!id) {
      return NextResponse.json(
        { error: "Address ID is required" },
        { status: 400 }
      );
    }

    const existingAddress = await prisma.address.findFirst({
      where: {
        id,
        userEmail: session.user.email,
      },
    });

    if (!existingAddress) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }

    if (updateData.isPrimary) {
      await prisma.address.updateMany({
        where: {
          userEmail: session.user.email,
          id: { not: id },
        },
        data: {
          isPrimary: false,
        },
      });
    }

    const address = await prisma.address.update({
      where: { id },
      data: {
        ...updateData,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ address });
  } catch (error) {
    console.error("Error updating address:", error);
    return NextResponse.json(
      { error: "Failed to update address" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Address ID is required" },
        { status: 400 }
      );
    }

    const existingAddress = await prisma.address.findFirst({
      where: {
        id,
        userEmail: session.user.email,
      },
    });

    if (!existingAddress) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }

    await prisma.address.delete({
      where: { id },
    });

    if (existingAddress.isPrimary) {
      const oldestAddress = await prisma.address.findFirst({
        where: {
          userEmail: session.user.email,
        },
        orderBy: {
          createdAt: "asc",
        },
      });

      if (oldestAddress) {
        await prisma.address.update({
          where: { id: oldestAddress.id },
          data: { isPrimary: true },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting address:", error);
    return NextResponse.json(
      { error: "Failed to delete address" },
      { status: 500 }
    );
  }
}
