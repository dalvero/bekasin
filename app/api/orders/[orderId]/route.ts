// app/api/orders/[orderId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { Prisma } from "@prisma/client";

type OrderItemWithProduct = Prisma.OrderItemGetPayload<{
  include: { product: { select: { id: true; title: true; images: true } } };
}>;

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const session = await getAuthSession();

  if (!session?.user?.email) {
    return NextResponse.json(
      { error: "Tidak terautentikasi" },
      { status: 401 }
    );
  }

  const { orderId } = params;

  if (!orderId) {
    return NextResponse.json(
      { error: "ID Pesanan tidak ditemukan" },
      { status: 400 }
    );
  }

  try {
    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        userEmail: true,
        totalAmount: true,
        // TAMBAH FIELD INI:
        customerName: true,
        shippingAddress: true,
        phoneNumber: true,
        shippingCost: true,
        shippingMethod: true,
        paymentMethod: true,
        orderNotes: true,
        items: {
          select: {
            id: true,
            quantity: true,
            orderId: true,
            productId: true,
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
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (
      session.user.role !== "SELLER" &&
      order.userEmail !== session.user.email
    ) {
      return NextResponse.json(
        { error: "Tidak diizinkan mengakses pesanan ini" },
        { status: 403 }
      );
    }

    const responseOrder = {
      ...order,
      totalAmount: order.totalAmount,
      items: order.items.map((item: OrderItemWithProduct) => ({
        ...item,
        price: item.price,
        product: {
          ...item.product,
          image: (item.product.images as string[])?.[0] || null,
        },
      })),
    };

    return NextResponse.json(responseOrder);
  } catch (error) {
    console.error(`Error fetching order ${orderId}:`, error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
