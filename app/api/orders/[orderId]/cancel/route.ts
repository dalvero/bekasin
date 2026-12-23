import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { cancelMidtransTransaction } from "@/lib/midtrans";
import { cancelOrderAndRestoreStock } from "@/lib/orderActions";
import { z } from "zod";
export const dynamic = "force-dynamic";

const bodySchema = z
  .object({
    midtransOrderId: z.string().optional(),
  })
  .optional();

/**
 * Pembatalan pesanan oleh pembeli (hanya diizinkan saat status masih PENDING).
 * Stok produk dikembalikan secara atomik dan transaksi Midtrans pending dibatalkan best-effort.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user?.email) {
    return NextResponse.json(
      { error: "Tidak terautentikasi." },
      { status: 401 }
    );
  }

  const { orderId } = params;
  if (!orderId) {
    return NextResponse.json(
      { error: "ID pesanan diperlukan." },
      { status: 400 }
    );
  }

  try {
    const rawBody = await request.json().catch(() => undefined);
    const parsed = bodySchema.safeParse(rawBody);
    const midtransOrderId = parsed.success
      ? parsed.data?.midtransOrderId
      : undefined;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        userEmail: true,
        status: true,
        paymentMethod: true,
        items: { select: { productId: true, quantity: true } },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      order.userEmail !== session.user.email &&
      session.user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { error: "Tidak diizinkan membatalkan pesanan ini." },
        { status: 403 }
      );
    }

    if (order.status.toUpperCase() !== "PENDING") {
      return NextResponse.json(
        { error: "Hanya pesanan berstatus Menunggu yang dapat dibatalkan." },
        { status: 400 }
      );
    }

    const cancelled = await cancelOrderAndRestoreStock(
      order.id,
      order.status,
      order.items
    );

    if (!cancelled) {
      return NextResponse.json(
        { error: "Status pesanan sudah berubah. Silakan muat ulang halaman." },
        { status: 409 }
      );
    }

    // Batalkan transaksi pending di Midtrans secara best-effort (tanpa menggagalkan pembatalan DB)
    if ((order.paymentMethod || "cod").toLowerCase() !== "cod") {
      const ids = Array.from(
        new Set([midtransOrderId, order.id].filter(Boolean))
      ) as string[];
      await Promise.allSettled(ids.map((id) => cancelMidtransTransaction(id)));
    }

    return NextResponse.json({
      message: "Pesanan berhasil dibatalkan.",
      status: "CANCELLED",
    });
  } catch (error) {
    console.error(`Error cancelling order ${orderId}:`, error);
    return NextResponse.json(
      { error: "Gagal membatalkan pesanan." },
      { status: 500 }
    );
  }
}
