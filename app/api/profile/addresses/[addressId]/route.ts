import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { addressId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { addressId } = params;

    if (!addressId) {
      return NextResponse.json(
        { error: "Address ID is required" },
        { status: 400 }
      );
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userEmail: session.user.email,
      },
    });

    if (!address) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }

    return NextResponse.json({ address });
  } catch (error) {
    console.error("Error fetching address:", error);
    return NextResponse.json(
      { error: "Failed to fetch address" },
      { status: 500 }
    );
  }
}
export async function PUT(
  request: Request,
  { params }: { params: { addressId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { addressId } = params;
    const data = await request.json();

    if (!addressId) {
      return NextResponse.json(
        { error: "Address ID is required" },
        { status: 400 }
      );
    }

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

    const existingAddress = await prisma.address.findFirst({
      where: {
        id: addressId,
        userEmail: session.user.email,
      },
    });

    if (!existingAddress) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }

    if (data.isPrimary && !existingAddress.isPrimary) {
      await prisma.address.updateMany({
        where: {
          userEmail: session.user.email,
          id: { not: addressId },
        },
        data: {
          isPrimary: false,
        },
      });
    }

    const address = await prisma.address.update({
      where: { id: addressId },
      data: {
        label: data.label,
        recipientName: data.recipientName,
        phoneNumber: data.phoneNumber,
        fullAddress: data.fullAddress,
        city: data.city,
        province: data.province,
        postalCode: data.postalCode,
        isPrimary: data.isPrimary || false,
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

export async function PATCH(
  request: Request,
  { params }: { params: { addressId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { addressId } = params;
    const data = await request.json();

    if (!addressId) {
      return NextResponse.json(
        { error: "Address ID is required" },
        { status: 400 }
      );
    }

    const existingAddress = await prisma.address.findFirst({
      where: {
        id: addressId,
        userEmail: session.user.email,
      },
    });

    if (!existingAddress) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }

    if (data.isPrimary && !existingAddress.isPrimary) {
      await prisma.address.updateMany({
        where: {
          userEmail: session.user.email,
          id: { not: addressId },
        },
        data: {
          isPrimary: false,
        },
      });
    }

    const address = await prisma.address.update({
      where: { id: addressId },
      data: {
        ...data,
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

export async function DELETE(
  request: Request,
  { params }: { params: { addressId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { addressId } = params;

    if (!addressId) {
      return NextResponse.json(
        { error: "Address ID is required" },
        { status: 400 }
      );
    }

    const existingAddress = await prisma.address.findFirst({
      where: {
        id: addressId,
        userEmail: session.user.email,
      },
    });

    if (!existingAddress) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }

    await prisma.address.delete({
      where: { id: addressId },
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
