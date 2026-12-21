import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatOrderId } from "@/lib/orders";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Anda harus login terlebih dahulu" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        role: true,
        storeProfile: { select: { id: true } },
      },
    });

    if (!user || user.role !== "SELLER") {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke toko" },
        { status: 403 }
      );
    }

    if (!user.storeProfile) {
      return NextResponse.json(
        { error: "Data toko tidak ditemukan" },
        { status: 404 }
      );
    }

    const sellerId = user.id;

    // Awal hari ini (00:00 WIB / Asia/Jakarta)
    const todayWibStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const startOfTodayWib = new Date(`${todayWibStr}T00:00:00+07:00`);

    const sellerOrderFilter = {
      items: { some: { product: { sellerId } } },
    };

    const [
      todayOrders,
      pendingOrders,
      lowStockProducts,
      distinctCustomers,
      recentOrders,
    ] = await prisma.$transaction([
      prisma.order.findMany({
        where: {
          ...sellerOrderFilter,
          createdAt: { gte: startOfTodayWib },
          status: { notIn: ["CANCELLED", "REFUNDED", "cancelled", "refunded"] },
        },
        select: { totalAmount: true },
      }),
      prisma.order.count({
        where: {
          ...sellerOrderFilter,
          status: { equals: "PENDING", mode: "insensitive" },
        },
      }),
      prisma.product.count({
        where: {
          sellerId,
          isPublished: true,
          stock: { lte: 2 },
        },
      }),
      prisma.order.findMany({
        where: sellerOrderFilter,
        distinct: ["userEmail"],
        select: { userEmail: true },
      }),
      prisma.order.findMany({
        where: sellerOrderFilter,
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          status: true,
          totalAmount: true,
          customerName: true,
          createdAt: true,
          user: { select: { name: true } },
        },
      }),
    ]);

    const todaySales = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    const recentActivities = recentOrders.map((order) => {
      const buyer = order.customerName || order.user?.name || "Pembeli";
      return {
        id: order.id,
        description: `Pesanan ${formatOrderId(order.id)} dari ${buyer} (Rp ${order.totalAmount.toLocaleString("id-ID")}) — ${order.status.toUpperCase()}`,
        time: new Date(order.createdAt).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
    });

    const importantAlerts: {
      id: string;
      message: string;
      severity: "info" | "warning" | "danger";
    }[] = [];

    if (pendingOrders > 0) {
      importantAlerts.push({
        id: "alert-pending-orders",
        message: `Ada ${pendingOrders} pesanan baru menunggu konfirmasi Anda di menu Pesanan Masuk.`,
        severity: "warning",
      });
    }
    if (lowStockProducts > 0) {
      importantAlerts.push({
        id: "alert-low-stock",
        message: `${lowStockProducts} produk aktif memiliki stok menipis (≤ 2 unit).`,
        severity: "danger",
      });
    }

    return NextResponse.json({
      todaySales,
      pendingOrders,
      lowStockProducts,
      totalCustomers: distinctCustomers.length,
      recentActivities,
      importantAlerts,
    });
  } catch (error) {
    console.error("Error fetching store summary:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat ringkasan toko" },
      { status: 500 }
    );
  }
}
