/* eslint-disable @typescript-eslint/no-unused-vars */
// app/api/mystore/orders/[orderId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { z } from "zod";

export interface SellerOrderDetailItem {
  id: string;
  productId: string;
  productTitle: string;
  productImage?: string | null;
  quantity: number;
  priceAtOrder: number;
}
export interface SellerOrderDetail {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  phoneNumber?: string | null;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  orderNotes?: string | null;
  shippingCost?: number | null;
  shippingMethod?: string | null;
  trackingNumber?: string | null;
  items: SellerOrderDetailItem[];
}
const updateOrderSchema = z.object({
  status: z.nativeEnum(OrderStatus).optional(),
  trackingNumber: z
    .string()
    .trim()
    .min(1, "Nomor resi tidak boleh kosong")
    .max(100)
    .optional()
    .nullable(),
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
              sellerId: sellerId,
            },
          },
        },
      },
      include: {
        user: {
          select: { name: true, email: true },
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
      (item) => {
        let mainImage = null;
        if (item.product.images) {
          let parsedImages: string[] = [];
          if (Array.isArray(item.product.images)) {
            parsedImages = item.product.images.filter(
              (img) => typeof img === "string"
            ) as string[];
          } else if (typeof item.product.images === "string") {
            try {
              const temp = JSON.parse(item.product.images);
              if (Array.isArray(temp))
                parsedImages = temp.filter((img) => typeof img === "string");
            } catch (e) {
              /* abaikan error parse */
            }
          }
          mainImage = parsedImages[0] || null;
        }
        return {
          id: item.id,
          productId: item.product.id,
          productTitle: item.product.title,
          productImage: mainImage,
          quantity: item.quantity,
          priceAtOrder: item.price,
          // variantInfo: item.variantInfo,
        };
      }
    );

    const responseData: Partial<SellerOrderDetail> = {
      id: order.id,
      createdAt: order.createdAt.toISOString(),
      customerName: order.user?.name || "Pembeli",
      customerEmail: order.user?.email || "-",
      totalAmount: order.totalAmount,
      status: order.status as OrderStatus,
      items: transformedItems,
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error(`Error fetching order detail ${orderId} API:`, error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal mengambil detail pesanan.";
    return NextResponse.json(
      {
        error: errorMessage,
        details: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 }
    );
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
      const formattedErrors = validation.error.flatten().fieldErrors;
      return NextResponse.json(
        { error: "Data update tidak valid.", details: formattedErrors },
        { status: 400 }
      );
    }

    const { status: newStatus, trackingNumber: newTrackingNumber } =
      validation.data;

    const orderToUpdate = await prisma.order.findFirst({
      where: {
        id: orderId,
        items: { some: { product: { sellerId: sellerId } } },
      },
      select: { id: true, status: true },
    });

    if (!orderToUpdate) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan atau Anda tidak memiliki akses." },
        { status: 404 }
      );
    }
    if (newStatus && newStatus === OrderStatus.SHIPPED && !newTrackingNumber) {
      return NextResponse.json(
        {
          error: 'Nomor resi wajib diisi jika status diubah menjadi "Dikirim".',
          details: { trackingNumber: ["Nomor resi wajib diisi."] },
        },
        { status: 400 }
      );
    }

    const dataToUpdate: Prisma.OrderUpdateInput = {};
    if (newStatus !== undefined) {
      dataToUpdate.status = newStatus;
    }
    if (newTrackingNumber !== undefined) {
      console.log("Tracking number update is no longer supported");
    }

    if (Object.keys(dataToUpdate).length === 0) {
      return NextResponse.json(
        { message: "Tidak ada data yang diupdate." },
        { status: 200 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: dataToUpdate,
      select: {
        id: true,
        status: true,
      },
    });

    return NextResponse.json({
      message: "Pesanan berhasil diperbarui.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error(`Error updating order ${orderId} API:`, error);
    const errorMessage =
      error instanceof Error ? error.message : "Gagal memperbarui pesanan.";
    return NextResponse.json(
      {
        error: errorMessage,
        details: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 }
    );
  }
}
