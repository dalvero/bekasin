import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatOrderId } from "@/lib/orders";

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
        order: {
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
      },
      orderBy: { order: { createdAt: "desc" } },
      take: 100,
    });

    const grouped = new Map<
      string,
      {
        id: string;
        type: "ORDER_PAYMENT" | "WITHDRAWAL" | "REFUND";
        amount: number;
        status: "COMPLETED" | "PENDING" | "FAILED";
        description: string;
        createdAt: string;
      }
    >();

    for (const item of orderItems) {
      const orderId = item.order.id;
      const lineTotal = item.price * item.quantity;
      const existing = grouped.get(orderId);
      if (existing) {
        existing.amount += lineTotal;
        continue;
      }

      const rawStatus = (item.order.status || "").toUpperCase();
      const mappedStatus: "COMPLETED" | "PENDING" | "FAILED" =
        rawStatus === "COMPLETED"
          ? "COMPLETED"
          : rawStatus === "CANCELLED"
            ? "FAILED"
            : "PENDING";

      grouped.set(orderId, {
        id: orderId,
        type: "ORDER_PAYMENT",
        amount: lineTotal,
        status: mappedStatus,
        description: `Pembayaran pesanan ${formatOrderId(orderId)}`,
        createdAt: item.order.createdAt.toISOString(),
      });
    }

    return NextResponse.json({
      transactions: [...grouped.values()].slice(0, 50),
    });
  } catch (error) {
    console.error("Error fetching payout transactions:", error);
    return NextResponse.json(
      { error: "Gagal memuat riwayat transaksi." },
      { status: 500 }
    );
  }
}
