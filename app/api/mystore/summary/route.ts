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
      include: {
        storeProfile: true,
      },
    });

    if (!user || user.role !== "SELLER") {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke toko" },
        { status: 403 }
      );
    }

    if (!user.storeProfile) {
      return NextResponse.json(
        { error: "Data toko tidak ditemukan" },
        { status: 404 }
      );
    }
    const storeSummary = {
      todayOrders: Math.floor(Math.random() * 10),
      monthlyOrders: Math.floor(Math.random() * 100),
      totalProducts: Math.floor(Math.random() * 50),
      totalRevenue: Math.floor(Math.random() * 10000000),
      recentOrders: [
        {
          id: "ord1",
          customerName: "John Doe",
          amount: 150000,
          status: "PENDING",
          date: new Date().toISOString(),
        },
        {
          id: "ord2",
          customerName: "Jane Smith",
          amount: 250000,
          status: "COMPLETED",
          date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        },
      ],
      popularProducts: [
        {
          id: "prod1",
          name: "Product A",
          sold: 15,
          stock: 50,
        },
        {
          id: "prod2",
          name: "Product B",
          sold: 12,
          stock: 30,
        },
      ],
    };

    return NextResponse.json({
      success: true,
      data: storeSummary,
    });
  } catch (error) {
    console.error("Error fetching store summary:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat ringkasan toko" },
      { status: 500 }
    );
  }
}
