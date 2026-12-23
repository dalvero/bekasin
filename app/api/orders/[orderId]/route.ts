// app/api/orders/[orderId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { estimateDelivery } from "@/lib/orders";
import { Prisma } from "@prisma/client";

type OrderItemWithProduct = Prisma.OrderItemGetPayload<{
  include: {
    product: {
      select: {
        id: true;
        title: true;
        images: true;
        locationCity: true;
        locationProvince: true;
        seller: {
          select: {
            name: true;
            storeProfile: { select: { storeName: true } };
          };
        };
      };
    };
  };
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
                locationCity: true,
                locationProvince: true,
                seller: {
                  select: {
                    name: true,
                    storeProfile: {
                      select: { storeName: true },
                    },
                  },
                },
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
      session.user.role !== "ADMIN" &&
      order.userEmail !== session.user.email
    ) {
      return NextResponse.json(
        { error: "Tidak diizinkan mengakses pesanan ini" },
        { status: 403 }
      );
    }

    const firstProduct = order.items[0]?.product;
    const storeName =
      firstProduct?.seller?.storeProfile?.storeName ||
      firstProduct?.seller?.name ||
      "Toko Bekasin";
    const deliveryEstimate = estimateDelivery({
      sellerCity: firstProduct?.locationCity,
      sellerProvince: firstProduct?.locationProvince,
      buyerAddress: order.shippingAddress,
      orderDate: order.createdAt,
    });

    const responseOrder = {
      ...order,
      storeName,
      deliveryEstimate,
      totalAmount: order.totalAmount,
      items: order.items.map((item: OrderItemWithProduct) => ({
        ...item,
        price: item.price,
        product: {
          id: item.product.id,
          title: item.product.title,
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

/**
 * Hapus pesanan yang sudah DIBATALKAN oleh pemilik pesanan (atau ADMIN).
 * Pesanan selain CANCELLED ditolak secara atomik untuk menjaga integritas transaksi.
 */
export async function DELETE(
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
      where: { id: orderId },
      select: { id: true, userEmail: true, status: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (
      session.user.role !== "ADMIN" &&
      order.userEmail !== session.user.email
    ) {
      return NextResponse.json(
        { error: "Tidak diizinkan menghapus pesanan ini" },
        { status: 403 }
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
    console.error(`Error deleting order ${orderId}:`, error);
    return NextResponse.json(
      { error: "Gagal menghapus pesanan." },
      { status: 500 }
    );
  }
}
