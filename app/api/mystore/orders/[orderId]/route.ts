// app/api/mystore/orders/[orderId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import {
  canSellerTransitionStatus,
  derivePaymentStatus,
  estimateDelivery,
  extractFirstImage,
} from "@/lib/orders";
import type { SellerOrderDetail, SellerOrderDetailItem } from "@/types";
export const dynamic = "force-dynamic";

const updateOrderSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sellerId = session.user.id;
  const { orderId } = params;

  if (!orderId) {
    return NextResponse.json({ error: "Order ID diperlukan" }, { status: 400 });
  }

  try {
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        items: {
          some: {
            product: {
              sellerId,
            },
          },
        },
      },
      include: {
        user: {
          select: { name: true, email: true, phoneNumber: true },
        },
        items: {
          select: {
            id: true,
            quantity: true,
            price: true,
            product: {
              select: {
                id: true,
                title: true,
                images: true,
                locationCity: true,
                locationProvince: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan atau Anda tidak memiliki akses." },
        { status: 404 }
      );
    }

    const transformedItems: SellerOrderDetailItem[] = order.items.map(
      (item) => ({
        id: item.id,
        productId: item.product.id,
        productTitle: item.product.title,
        productImage: extractFirstImage(item.product.images),
        quantity: item.quantity,
        priceAtOrder: item.price,
      })
    );

    const firstProduct = order.items[0]?.product;
    const derivedPayment = derivePaymentStatus(
      order.status,
      order.paymentMethod
    );
    const deliveryEstimate = estimateDelivery({
      sellerCity: firstProduct?.locationCity,
      sellerProvince: firstProduct?.locationProvince,
      buyerAddress: order.shippingAddress,
      orderDate: order.createdAt,
    });

    const responseData: SellerOrderDetail = {
      id: order.id,
      createdAt: order.createdAt.toISOString(),
      customerName: order.customerName || order.user?.name || "Pembeli",
      customerEmail: order.user?.email || "-",
      shippingAddress: order.shippingAddress || "-",
      phoneNumber: order.phoneNumber || order.user?.phoneNumber || null,
      orderNotes: order.orderNotes || null,
      shippingCost: order.shippingCost ?? 0,
      shippingMethod: order.shippingMethod || "direct_delivery",
      paymentMethod: order.paymentMethod || "cod",
      paymentStatus: derivedPayment.code,
      paymentStatusLabel: derivedPayment.label,
      deliveryEstimate,
      totalAmount: order.totalAmount,
      status: order.status.toUpperCase() as OrderStatus,
      items: transformedItems,
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error(`Error fetching order detail ${orderId} API:`, error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal mengambil detail pesanan.";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sellerId = session.user.id;
  const { orderId } = params;

  if (!orderId) {
    return NextResponse.json({ error: "Order ID diperlukan" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const validation = updateOrderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Status pesanan tidak valid.",
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { status: newStatus } = validation.data;

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const orderToUpdate = await tx.order.findFirst({
        where: {
          id: orderId,
          items: { some: { product: { sellerId } } },
        },
        select: {
          id: true,
          status: true,
          paymentMethod: true,
          items: {
            select: { productId: true, quantity: true },
          },
        },
      });

      if (!orderToUpdate) {
        throw new Error("NOT_FOUND");
      }

      const currentStatus = orderToUpdate.status.toUpperCase();
      if (currentStatus === newStatus) {
        return orderToUpdate;
      }

      if (!canSellerTransitionStatus(currentStatus, newStatus)) {
        throw new Error(
          `Transisi status dari ${currentStatus} ke ${newStatus} tidak diizinkan.`
        );
      }

      // Gunakan updateMany dengan guard status lama agar mencegah double-restore stok saat klik ganda
      const updateResult = await tx.order.updateMany({
        where: { id: orderId, status: orderToUpdate.status },
        data: { status: newStatus },
      });

      if (updateResult.count !== 1) {
        throw new Error("CONFLICT");
      }

      // Kembalikan stok produk secara atomik jika pesanan dibatalkan penjual
      if (newStatus === OrderStatus.CANCELLED) {
        for (const item of orderToUpdate.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity },
              isSold: false,
              soldAt: null,
            },
          });
        }
      }

      return {
        id: orderToUpdate.id,
        status: newStatus,
        paymentMethod: orderToUpdate.paymentMethod,
      };
    });

    const derivedPayment = derivePaymentStatus(
      updatedOrder.status,
      updatedOrder.paymentMethod
    );

    return NextResponse.json({
      message: "Status pesanan berhasil diperbarui.",
      order: {
        id: updatedOrder.id,
        status: updatedOrder.status,
        paymentStatus: derivedPayment.code,
        paymentStatusLabel: derivedPayment.label,
      },
    });
  } catch (error) {
    console.error(`Error updating order ${orderId} API:`, error);
    if (error instanceof Error) {
      if (error.message === "NOT_FOUND") {
        return NextResponse.json(
          { error: "Pesanan tidak ditemukan atau Anda tidak memiliki akses." },
          { status: 404 }
        );
      }
      if (error.message === "CONFLICT") {
        return NextResponse.json(
          { error: "Status pesanan sudah berubah. Silakan muat ulang halaman." },
          { status: 409 }
        );
      }
      if (error.message.startsWith("Transisi status")) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}
