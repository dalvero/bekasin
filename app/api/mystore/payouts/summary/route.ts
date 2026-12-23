import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "SELLER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const orderItems = await prisma.orderItem.findMany({
      where: {
        product: { sellerId: session.user.id },
      },
      select: {
        price: true,
        quantity: true,
        order: { select: { status: true } },
      },
    });

    let availableBalance = 0;
    let pendingBalance = 0;

    for (const item of orderItems) {
      const status = (item.order.status || "").toUpperCase();
      const lineTotal = item.price * item.quantity;
      if (status === "COMPLETED") {
        availableBalance += lineTotal;
      } else if (
        status === "PAID" ||
        status === "PROCESSING" ||
        status === "SHIPPED" ||
        status === "DELIVERED"
      ) {
        pendingBalance += lineTotal;
      }
    }

    return NextResponse.json({
      availableBalance,
      pendingBalance,
      totalEarnings: availableBalance + pendingBalance,
      lastPayout: null,
    });
  } catch (error) {
    console.error("Error fetching payout summary:", error);
    return NextResponse.json(
      { error: "Gagal memuat ringkasan pendapatan." },
      { status: 500 }
    );
  }
}
