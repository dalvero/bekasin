// app/api/mystore/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { OrderStatus, Prisma } from "@prisma/client";
import {
  derivePaymentStatus,
  estimateDelivery,
  extractFirstImage,
} from "@/lib/orders";
import type { SellerOrderListItem } from "@/types";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getAuthSession();

  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json(
      { error: "Unauthorized: Seller access required." },
      { status: 401 }
    );
  }
  const sellerId = session.user.id;

  const { searchParams } = new URL(request.url);
  const rawStatus = (searchParams.get("status") || "all").trim();
  const normalizedStatus =
    rawStatus.toLowerCase() === "all" ? "all" : rawStatus.toUpperCase();
  const searchQuery = (searchParams.get("search") || "").trim();
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10)
  );
  const skip = (page - 1) * limit;

  const baseSellerWhere: Prisma.OrderWhereInput = {
    items: {
      some: {
        product: {
          sellerId,
        },
      },
    },
  };

  const whereCondition: Prisma.OrderWhereInput = { ...baseSellerWhere };

  if (
    normalizedStatus !== "all" &&
    Object.values(OrderStatus).includes(normalizedStatus as OrderStatus)
  ) {
    whereCondition.status = { equals: normalizedStatus, mode: "insensitive" };
  }

  if (searchQuery) {
    whereCondition.OR = [
      { id: { contains: searchQuery, mode: "insensitive" } },
      { customerName: { contains: searchQuery, mode: "insensitive" } },
      { user: { name: { contains: searchQuery, mode: "insensitive" } } },
      { user: { email: { contains: searchQuery, mode: "insensitive" } } },
      {
        items: {
          some: {
            product: {
              title: { contains: searchQuery, mode: "insensitive" },
            },
          },
        },
      },
    ];
  }

  try {
    const [orders, totalOrders, groupedStatuses] = await prisma.$transaction([
      prisma.order.findMany({
        where: whereCondition,
        select: {
          id: true,
          createdAt: true,
          totalAmount: true,
          status: true,
          customerName: true,
          shippingAddress: true,
          shippingMethod: true,
          paymentMethod: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          items: {
            select: {
              quantity: true,
              product: {
                select: {
                  title: true,
                  images: true,
                  locationCity: true,
                  locationProvince: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.order.count({ where: whereCondition }),
      prisma.order.groupBy({
        by: ["status"],
        where: baseSellerWhere,
        orderBy: { status: "asc" },
        _count: { _all: true },
      }),
    ]);

    const statusCounts: Record<string, number> = { all: 0 };
    for (const row of groupedStatuses) {
      const count =
        typeof row._count === "object" && row._count?._all
          ? row._count._all
          : 0;
      const key = String(row.status).toUpperCase();
      statusCounts[key] = (statusCounts[key] || 0) + count;
      statusCounts.all += count;
    }

    const transformedOrders: SellerOrderListItem[] = orders.map((order) => {
      const itemCount = order.items.reduce(
        (sum: number, item: { quantity: number }) => sum + item.quantity,
        0
      );
      const firstProduct = order.items[0]?.product;
      const customerDisplayName =
        order.customerName || order.user?.name || order.user?.email || "Pelanggan";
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

      return {
        id: order.id,
        createdAt: order.createdAt.toISOString(),
        customerName: customerDisplayName,
        totalAmount: order.totalAmount,
        itemCount,
        firstProductTitle: firstProduct?.title || "Produk Pesanan",
        firstProductImage: extractFirstImage(firstProduct?.images),
        shippingMethod: order.shippingMethod,
        paymentMethod: order.paymentMethod,
        status: order.status.toUpperCase() as OrderStatus,
        paymentStatus: derivedPayment.code,
        paymentStatusLabel: derivedPayment.label,
        deliveryEstimate,
      };
    });

    return NextResponse.json({
      data: transformedOrders,
      statusCounts,
      pagination: {
        page,
        limit,
        total: totalOrders,
        totalPages: Math.max(1, Math.ceil(totalOrders / limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching seller orders API:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal mengambil daftar pesanan.";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
