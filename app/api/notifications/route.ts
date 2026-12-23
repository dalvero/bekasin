import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatOrderId } from "@/lib/orders";

export const dynamic = "force-dynamic";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  href: string;
  createdAt: string;
}

const BUYER_ORDER_STATUS_TEXT: Record<string, { title: string; body: string }> = {
  PROCESSING: {
    title: "Pesanan Diproses",
    body: "sedang disiapkan oleh penjual.",
  },
  SHIPPED: {
    title: "Pesanan Dikirim",
    body: "sudah dalam perjalanan ke alamatmu.",
  },
  DELIVERED: {
    title: "Pesanan Tiba",
    body: "telah sampai. Silakan konfirmasi terima.",
  },
  COMPLETED: {
    title: "Pesanan Selesai",
    body: "selesai. Yuk beri ulasan produknya!",
  },
  CANCELLED: {
    title: "Pesanan Dibatalkan",
    body: "telah dibatalkan.",
  },
};

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const userEmail = session.user.email;
    const isSeller = session.user.role === "SELLER";

    const [buyerOrders, buyerReplies, sellerOrders, sellerReviews] =
      await Promise.all([
        prisma.order.findMany({
          where: { userEmail },
          orderBy: { updatedAt: "desc" },
          take: 8,
          select: { id: true, status: true, updatedAt: true },
        }),
        prisma.review.findMany({
          where: { customerId: userId, response: { not: null } },
          orderBy: { updatedAt: "desc" },
          take: 5,
          select: {
            id: true,
            productId: true,
            updatedAt: true,
            product: { select: { title: true } },
          },
        }),
        isSeller
          ? prisma.order.findMany({
              where: { items: { some: { product: { sellerId: userId } } } },
              orderBy: { createdAt: "desc" },
              take: 8,
              select: {
                id: true,
                status: true,
                createdAt: true,
                customerName: true,
              },
            })
          : Promise.resolve([]),
        isSeller
          ? prisma.review.findMany({
              where: { product: { sellerId: userId } },
              orderBy: { createdAt: "desc" },
              take: 5,
              select: {
                id: true,
                rating: true,
                createdAt: true,
                User: { select: { name: true } },
                product: { select: { title: true } },
              },
            })
          : Promise.resolve([]),
      ]);

    const items: NotificationItem[] = [];

    for (const order of buyerOrders) {
      const statusUpper = (order.status || "").toUpperCase();
      const meta = BUYER_ORDER_STATUS_TEXT[statusUpper];
      if (!meta) continue;
      items.push({
        id: `buyer-order-${order.id}-${statusUpper}`,
        title: meta.title,
        message: `Pesanan ${formatOrderId(order.id)} ${meta.body}`,
        href: `/profile/orders/${order.id}`,
        createdAt: order.updatedAt.toISOString(),
      });
    }

    for (const review of buyerReplies) {
      items.push({
        id: `buyer-reply-${review.id}-${review.updatedAt.getTime()}`,
        title: "Ulasan Dibalas Toko",
        message: `Penjual membalas ulasanmu pada "${review.product.title}".`,
        href: `/products/${review.productId}`,
        createdAt: review.updatedAt.toISOString(),
      });
    }

    for (const order of sellerOrders) {
      items.push({
        id: `seller-order-${order.id}`,
        title: "Pesanan Baru Masuk",
        message: `${order.customerName || "Pembeli"} membuat pesanan ${formatOrderId(order.id)}.`,
        href: `/mystore/orders/${order.id}`,
        createdAt: order.createdAt.toISOString(),
      });
    }

    for (const review of sellerReviews) {
      items.push({
        id: `seller-review-${review.id}`,
        title: "Ulasan Baru Diterima",
        message: `${review.User.name || "Pembeli"} memberi ${review.rating}★ pada "${review.product.title}".`,
        href: "/mystore/reviews",
        createdAt: review.createdAt.toISOString(),
      });
    }

    items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      notifications: items.slice(0, 15),
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json(
      { error: "Gagal memuat notifikasi." },
      { status: 500 }
    );
  }
}
