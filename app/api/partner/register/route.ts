import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Anda harus login terlebih dahulu" },
        { status: 401 }
      );
    }

    const data = await request.json();
    const {
      businessName,
      description,
      location,
      latitude,
      longitude,
      phoneNumber,
      email,
      address,
      website,
      instagram,
      facebook,
      expertise,
    } = data;

    if (
      !businessName ||
      !description ||
      !location ||
      !latitude ||
      !longitude ||
      !phoneNumber ||
      !email ||
      !address ||
      !expertise ||
      !Array.isArray(expertise)
    ) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    const existingPartner = await prisma.partner.findFirst({
      where: {
        userId: session.user.id,
        status: {
          in: ["PENDING", "APPROVED"],
        },
      },
    });

    if (existingPartner) {
      return NextResponse.json(
        {
          error:
            existingPartner.status === "PENDING"
              ? "Aplikasi Anda sedang dalam proses review"
              : "Anda sudah terdaftar sebagai mitra",
        },
        { status: 400 }
      );
    }

    const partner = await prisma.partner.create({
      data: {
        businessName,
        description,
        location,
        latitude: Number(latitude),
        longitude: Number(longitude),
        phoneNumber,
        email,
        address,
        website,
        instagram: instagram || "-",
        facebook: facebook || "-",
        expertise: expertise as Prisma.InputJsonValue,
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      message: "Pendaftaran mitra berhasil",
      partner,
    });
  } catch (error) {
    console.error("Error registering partner:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mendaftar sebagai mitra" },
      { status: 500 }
    );
  }
}
