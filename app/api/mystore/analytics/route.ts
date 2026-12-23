import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatOrderId } from "@/lib/orders";

export const dynamic = "force-dynamic";

function getStartDate(timeRange: string): Date {
  const now = new Date();
  if (timeRange === "week") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (timeRange === "year") {
    return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
  }
  return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "SELLER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const sellerId = session.user.id;
    const { searchParams } = new URL(req.url);
    const timeRange = searchParams.get("timeRange") || "month";
    const startDate = getStartDate(timeRange);

    const [products, orderItems] = await Promise.all([
      prisma.product.findMany({
        where: { sellerId },
        select: {
          id: true,
          title: true,
          views: true,
          stock: true,
        },
      }),
      prisma.orderItem.findMany({
        where: {
          product: { sellerId },
          order: { createdAt: { gte: startDate } },
        },
        select: {
          quantity: true,
          price: true,
          productId: true,
          order: {
            select: {
              id: true,
              createdAt: true,
              customerName: true,
              userEmail: true,
              status: true,
            },
          },
        },
      }),
    ]);

    const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);
    const salesByProduct = new Map<string, number>();
    const orderMap = new Map<
      string,
      {
        id: string;
        date: string;
        customerName: string;
        amount: number;
        status: string;
      }
    >();
    const customerSet = new Set<string>();
    let totalSales = 0;

    for (const item of orderItems) {
      const statusUpper = (item.order.status || "").toUpperCase();
      const lineTotal = item.price * item.quantity;

      if (statusUpper !== "CANCELLED") {
        totalSales += lineTotal;
        salesByProduct.set(
          item.productId,
          (salesByProduct.get(item.productId) || 0) + item.quantity
        );
        customerSet.add(item.order.userEmail);
      }

      const existing = orderMap.get(item.order.id);
      if (existing) {
        existing.amount += lineTotal;
      } else {
        orderMap.set(item.order.id, {
          id: formatOrderId(item.order.id),
          date: item.order.createdAt.toISOString(),
          customerName: item.order.customerName || item.order.userEmail,
          amount: lineTotal,
          status: statusUpper,
        });
      }
    }

    const topProducts = [...products]
      .map((p) => ({
        id: p.id,
        name: p.title,
        sales: salesByProduct.get(p.id) || 0,
        views: p.views || 0,
        stock: p.stock,
      }))
      .sort((a, b) => b.sales - a.sales || b.views - a.views)
      .slice(0, 5);

    const recentOrders = [...orderMap.values()]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    return NextResponse.json({
      totalSales,
      totalOrders: orderMap.size,
      totalCustomers: customerSet.size,
      totalViews,
      topProducts,
      recentOrders,
    });
  } catch (error) {
    console.error("Error fetching seller analytics:", error);
    return NextResponse.json(
      { error: "Gagal memuat data analitik." },
      { status: 500 }
    );
  }
}
