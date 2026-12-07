// app/api/mystore/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { OrderStatus, Prisma, PaymentStatus } from "@prisma/client";
export const dynamic = "force-dynamic";

export interface SellerOrderListItem {
  id: string;
  createdAt: string;
  customerName: string;
  totalAmount: number;
  itemCount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}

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
  const statusFilter =
    (searchParams.get("status") as OrderStatus | "all") || "all";
  const searchQuery = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "10", 10);
  const skip = (page - 1) * limit;

  const whereCondition: Prisma.OrderWhereInput = {
    items: {
      some: {
        product: {
          sellerId: sellerId,
        },
      },
    },
  };

  if (statusFilter && statusFilter !== "all") {
    whereCondition.status = statusFilter;
  }

  if (searchQuery) {
    whereCondition.OR = [
      { id: { contains: searchQuery, mode: "insensitive" } },
      { user: { name: { contains: searchQuery, mode: "insensitive" } } },
      { user: { email: { contains: searchQuery, mode: "insensitive" } } },
    ];
  }

  try {
    const [orders, totalOrders] = await prisma.$transaction([
      prisma.order.findMany({
        where: whereCondition,
        select: {
          id: true,
          createdAt: true,
          totalAmount: true,
          status: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          items: {
            select: {
              quantity: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: skip,
        take: limit,
      }),
      prisma.order.count({ where: whereCondition }),
    ]);

    const transformedOrders: SellerOrderListItem[] = orders.map((order) => {
      const itemCount = order.items.reduce(
        (sum: number, item: { quantity: number }) => sum + item.quantity,
        0
      );

      const customerDisplayName =
        order.user?.name || order.user?.email || "Pelanggan";

      return {
        id: order.id,
        createdAt: order.createdAt.toISOString(),
        customerName: customerDisplayName,
        totalAmount: order.totalAmount,
        itemCount: itemCount,
        status: order.status as OrderStatus,
        paymentStatus: PaymentStatus.PENDING,
      };
    });

    return NextResponse.json({
      data: transformedOrders,
      pagination: {
        page,
        limit,
        total: totalOrders,
        totalPages: Math.ceil(totalOrders / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching seller orders API:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal mengambil daftar pesanan.";
    return NextResponse.json(
      {
        error: errorMessage,
        details: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 }
    );
  }
}
