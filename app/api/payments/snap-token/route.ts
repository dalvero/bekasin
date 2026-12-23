import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import {
  createSnapTransaction,
  fetchMidtransTransactionStatus,
  mapMidtransStatusToOrderStatus,
} from "@/lib/midtrans";
import { getPaymentDeadline } from "@/lib/orders";
import { cancelOrderAndRestoreStock } from "@/lib/orderActions";
import { z } from "zod";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  orderId: z.string().min(1),
  midtransOrderId: z.string().optional(),
});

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
      include: {
        items: {
          include: {
            product: { select: { id: true, title: true } },
          },
        },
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
        { error: "Tidak diizinkan mengakses pesanan ini." },
        { status: 403 }
      );
    }

    const paymentMethod = (order.paymentMethod || "cod").toLowerCase();
    if (paymentMethod === "cod") {
      return NextResponse.json(
        { error: "Pesanan COD tidak memerlukan pembayaran online." },
        { status: 400 }
      );
    }

    if (order.status.toUpperCase() !== "PENDING") {
      return NextResponse.json(
        { error: "Pesanan ini tidak lagi menunggu pembayaran." },
        { status: 400 }
      );
    }

    // Cek transaksi sebelumnya (baik midtransOrderId retry maupun order.id asli)
    const lookupIds = Array.from(
      new Set([parsed.data.midtransOrderId, order.id].filter(Boolean))
    ) as string[];
    let existingTx: Awaited<ReturnType<typeof fetchMidtransTransactionStatus>> =
      null;
    for (const lookupId of lookupIds) {
      try {
        const res = await fetchMidtransTransactionStatus(lookupId);
        if (res?.transaction_status) {
          existingTx = res;
          const mapped = mapMidtransStatusToOrderStatus(
            res.transaction_status,
            res.fraud_status
          );
          if (mapped === "PROCESSING") {
            await prisma.order.updateMany({
              where: { id: order.id, status: order.status },
              data: { status: "PROCESSING" },
            });
            return NextResponse.json({
              alreadyPaid: true,
              status: "PROCESSING",
            });
          }
          break;
        }
      } catch {
        // Abaikan jika izin Core API: Read belum aktif
      }
    }

    // Cek batas waktu pembayaran pesanan — batalkan otomatis jika sudah kedaluwarsa
    const deadline = getPaymentDeadline(order.createdAt, paymentMethod);
    const remainingMinutes = deadline
      ? Math.floor((deadline.getTime() - Date.now()) / 60_000)
      : 15;

    if (deadline && remainingMinutes < 1) {
      await cancelOrderAndRestoreStock(order.id, order.status, order.items);
      return NextResponse.json(
        {
          error:
            "Batas waktu pembayaran sudah habis. Pesanan otomatis dibatalkan.",
          expired: true,
          status: "CANCELLED",
        },
        { status: 400 }
      );
    }

    const itemDetails = order.items.map((item) => ({
      id: item.productId,
      name: item.product.title,
      price: item.price,
      quantity: item.quantity,
    }));

    if (order.shippingCost > 0) {
      itemDetails.push({
        id: "SHIPPING",
        name: "Ongkos Kirim",
        price: order.shippingCost,
        quantity: 1,
      });
    }

    const baseParams = {
      grossAmount: order.totalAmount,
      paymentMethod,
      expiryMinutes: remainingMinutes,
      customer: {
        firstName: order.customerName || session.user.name || "Pembeli",
        email: order.userEmail,
        phone: order.phoneNumber,
        address: order.shippingAddress,
      },
      items: itemDetails,
    };

    let midtransOrderId = existingTx
      ? `${order.id}-R${Date.now().toString().slice(-6)}`
      : order.id;

    let snap: { token: string; redirectUrl: string };
    try {
      snap = await createSnapTransaction({
        ...baseParams,
        midtransOrderId,
      });
    } catch (err) {
      // Midtrans Snap menahan order_id meski popup ditutup/expired tanpa charge (GET /status bisa 404).
      // Retry otomatis sekali dengan suffix -R unik agar tombol "Bayar Sekarang" selalu berjalan.
      const msg = err instanceof Error ? err.message : "";
      if (msg.toLowerCase().includes("already been taken")) {
        midtransOrderId = `${order.id}-R${Date.now().toString().slice(-6)}`;
        snap = await createSnapTransaction({
          ...baseParams,
          midtransOrderId,
        });
      } else {
        throw err;
      }
    }

    return NextResponse.json({
      token: snap.token,
      redirectUrl: snap.redirectUrl,
      midtransOrderId,
    });
  } catch (error) {
    console.error("Error creating Midtrans Snap token:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Gagal memulai pembayaran Midtrans.",
      },
      { status: 500 }
    );
  }
}
