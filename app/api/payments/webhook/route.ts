import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  extractBaseOrderId,
  getMidtransConfig,
  mapMidtransStatusToOrderStatus,
  verifyMidtransSignature,
} from "@/lib/midtrans";
import { cancelOrderAndRestoreStock } from "@/lib/orderActions";
export const dynamic = "force-dynamic";

interface MidtransWebhookPayload {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
}

export async function POST(request: NextRequest) {
  try {
    const config = getMidtransConfig();
    const payload = (await request.json()) as MidtransWebhookPayload;

    const orderId = String(payload.order_id || "");
    const statusCode = String(payload.status_code || "");
    const grossAmount = String(payload.gross_amount || "");
    const signatureKey = String(payload.signature_key || "");

    const isValid = verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
      serverKey: config.serverKey,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid Midtrans signature" },
        { status: 403 }
      );
    }

    const baseOrderId = extractBaseOrderId(orderId);
    const nextStatus = mapMidtransStatusToOrderStatus(
      String(payload.transaction_status || ""),
      payload.fraud_status
    );

    const order = await prisma.order.findUnique({
      where: { id: baseOrderId },
      select: {
        id: true,
        status: true,
        totalAmount: true,
        items: { select: { productId: true, quantity: true } },
      },
    });
    if (!order) {
      return NextResponse.json({ received: true });
    }

    // Defense-in-depth: pastikan nominal dari Midtrans cocok dengan totalAmount DB
    if (
      nextStatus === "PROCESSING" &&
      Math.round(Number(grossAmount)) !== Math.round(order.totalAmount)
    ) {
      console.error(
        `Midtrans amount mismatch for ${baseOrderId}: expected ${order.totalAmount}, got ${grossAmount}`
      );
      return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
    }

    const currentStatus = order.status.toUpperCase();
    if (currentStatus === nextStatus) {
      return NextResponse.json({ received: true });
    }

    const canApply =
      (currentStatus === "PENDING" &&
        (nextStatus === "PROCESSING" || nextStatus === "CANCELLED")) ||
      (nextStatus === "REFUNDED" &&
        currentStatus !== "CANCELLED" &&
        currentStatus !== "REFUNDED");

    if (!canApply) {
      return NextResponse.json({ received: true });
    }

    if (nextStatus === "CANCELLED") {
      await cancelOrderAndRestoreStock(order.id, order.status, order.items);
    } else {
      await prisma.order.updateMany({
        where: { id: baseOrderId, status: order.status },
        data: { status: nextStatus },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Midtrans webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
