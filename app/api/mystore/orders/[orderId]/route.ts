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
import { cancelOrderAndRestoreStock } from "@/lib/orderActions";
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

    const orderToUpdate = await prisma.order.findFirst({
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
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan atau Anda tidak memiliki akses." },
        { status: 404 }
      );
    }

    const currentStatus = orderToUpdate.status.toUpperCase();
    let updatedOrder = orderToUpdate;

    if (currentStatus !== newStatus) {
      if (!canSellerTransitionStatus(currentStatus, newStatus)) {
        return NextResponse.json(
          {
            error: `Transisi status dari ${currentStatus} ke ${newStatus} tidak diizinkan.`,
          },
          { status: 400 }
        );
      }

      if (newStatus === OrderStatus.CANCELLED) {
        const cancelled = await cancelOrderAndRestoreStock(
          orderToUpdate.id,
          orderToUpdate.status,
          orderToUpdate.items
        );
        if (!cancelled) {
          return NextResponse.json(
            { error: "Status pesanan sudah berubah. Silakan muat ulang halaman." },
            { status: 409 }
          );
        }
      } else {
        const updateResult = await prisma.order.updateMany({
          where: { id: orderId, status: orderToUpdate.status },
          data: { status: newStatus },
        });
        if (updateResult.count !== 1) {
          return NextResponse.json(
            { error: "Status pesanan sudah berubah. Silakan muat ulang halaman." },
            { status: 409 }
          );
        }
      }

      updatedOrder = { ...orderToUpdate, status: newStatus };
    }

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
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}

/**
 * Hapus pesanan yang sudah DIBATALKAN dari daftar pesanan seller.
 * Pesanan selain CANCELLED ditolak secara atomik.
 */
export async function DELETE(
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
        items: { some: { product: { sellerId } } },
      },
      select: { id: true, status: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan atau Anda tidak memiliki akses." },
        { status: 404 }
      );
    }

    if (order.status.toUpperCase() !== "CANCELLED") {
      return NextResponse.json(
        { error: "Hanya pesanan yang dibatalkan yang dapat dihapus." },
        { status: 400 }
      );
    }

    const deleted = await prisma.order.deleteMany({
      where: {
        id: orderId,
        status: { equals: "CANCELLED", mode: "insensitive" },
      },
    });

    if (deleted.count !== 1) {
      return NextResponse.json(
        { error: "Pesanan tidak dapat dihapus karena statusnya telah berubah." },
        { status: 409 }
      );
    }

    return NextResponse.json({ message: "Pesanan berhasil dihapus." });
  } catch (error) {
    console.error(`Error deleting order ${orderId} API:`, error);
    return NextResponse.json(
      { error: "Gagal menghapus pesanan." },
      { status: 500 }
    );
  }
}
