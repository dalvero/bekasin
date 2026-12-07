import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Anda harus login terlebih dahulu" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    const partner = await prisma.partner.findUnique({
      where: { userId: user.id },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Anda belum terdaftar sebagai mitra" },
        { status: 404 }
      );
    }

    const settings = partner.notificationSettings
      ? JSON.parse(partner.notificationSettings as string)
      : {
          newMessage: true,
          orderUpdates: true,
          marketingEmails: false,
        };

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Error fetching notification settings:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat pengaturan notifikasi" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Anda harus login terlebih dahulu" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    const partner = await prisma.partner.findUnique({
      where: { userId: user.id },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Anda belum terdaftar sebagai mitra" },
        { status: 404 }
      );
    }

    const data = await request.json();
    const settings = {
      newMessage: data.newMessage,
      orderUpdates: data.orderUpdates,
      marketingEmails: data.marketingEmails,
    };

    const updatedPartner = await prisma.partner.update({
      where: { id: partner.id },
      data: {
        notificationSettings: JSON.stringify(settings),
      },
    });

    return NextResponse.json({
      settings: JSON.parse(updatedPartner.notificationSettings as string),
    });
  } catch (error) {
    console.error("Error updating notification settings:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui pengaturan notifikasi" },
      { status: 500 }
    );
  }
}
