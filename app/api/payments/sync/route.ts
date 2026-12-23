import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import {
  fetchMidtransTransactionStatus,
  mapMidtransStatusToOrderStatus,
} from "@/lib/midtrans";
import { isOrderPaymentExpired } from "@/lib/orders";
import { cancelOrderAndRestoreStock } from "@/lib/orderActions";
import { z } from "zod";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  orderId: z.string().min(1),
  midtransOrderId: z.string().optional(),
});

/**
 * Sinkronisasi status pembayaran langsung ke Midtrans API dari server.
 * Juga membatalkan pesanan & mengembalikan stok secara otomatis bila batas waktu pembayaran sudah habis.
 */
export async function POST(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "orderId tidak valid." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: parsed.data.orderId },
      select: {
        id: true,
        userEmail: true,
        status: true,
        paymentMethod: true,
        createdAt: true,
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
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if ((order.paymentMethod || "cod").toLowerCase() === "cod") {
      return NextResponse.json({ status: order.status, synced: false });
    }

    const explicitRetryId = parsed.data.midtransOrderId;
    const lookupIds = Array.from(
      new Set([explicitRetryId, order.id].filter(Boolean))
    ) as string[];

    let txStatus: Awaited<ReturnType<typeof fetchMidtransTransactionStatus>> =
      null;
    let matchedId: string | undefined;
    for (const lookupId of lookupIds) {
      const res = await fetchMidtransTransactionStatus(lookupId);
      if (res?.transaction_status) {
        txStatus = res;
        matchedId = lookupId;
        break;
      }
    }

    let appliedStatus = order.status.toUpperCase();
    const expiredByDeadline = isOrderPaymentExpired(
      order.createdAt,
      order.paymentMethod
    );

    if (txStatus?.transaction_status) {
      const nextStatus = mapMidtransStatusToOrderStatus(
        txStatus.transaction_status,
        txStatus.fraud_status
      );

      if (appliedStatus === "PENDING" && nextStatus !== "PENDING") {
        if (nextStatus === "PROCESSING" || nextStatus === "REFUNDED") {
          const updated = await prisma.order.updateMany({
            where: { id: order.id, status: order.status },
            data: { status: nextStatus },
          });
          if (updated.count === 1) appliedStatus = nextStatus;
        } else if (nextStatus === "CANCELLED") {
          // Cegah transaksi lama (order.id) membatalkan pesanan yang mungkin sudah dibayar lewat retry -R...
          // bila batas waktu pembayaran pesanan belum habis.
          const isLatestKnownTx =
            Boolean(explicitRetryId && matchedId === explicitRetryId) ||
            expiredByDeadline;
          if (isLatestKnownTx) {
            const cancelled = await cancelOrderAndRestoreStock(
              order.id,
              order.status,
              order.items
            );
            if (cancelled) appliedStatus = "CANCELLED";
          }
        }
      }

      return NextResponse.json({
        status: appliedStatus,
        midtransStatus: txStatus.transaction_status,
        paymentType: txStatus.payment_type || null,
        expired: appliedStatus === "CANCELLED" && expiredByDeadline,
        synced: true,
      });
    }

    // Jika belum terbayar di Midtrans dan batas waktu pembayaran sudah lewat, batalkan otomatis
    if (appliedStatus === "PENDING" && expiredByDeadline) {
      const cancelled = await cancelOrderAndRestoreStock(
        order.id,
        order.status,
        order.items
      );
      if (cancelled) appliedStatus = "CANCELLED";
      return NextResponse.json({
        status: appliedStatus,
        expired: true,
        synced: true,
      });
    }

    return NextResponse.json({ status: appliedStatus, synced: false });
  } catch (error) {
    console.error("Error syncing Midtrans status:", error);
    const msg =
      error instanceof Error
        ? error.message
        : "Gagal mengecek status pembayaran.";
    const status = msg.includes("HTTP 403") || msg.includes("HTTP 401") ? 502 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
