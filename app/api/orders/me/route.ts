// app/api/orders/me/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { estimateDelivery } from "@/lib/orders";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: {
        userEmail: session.user.email,
      },
      include: {
        items: {
          include: {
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
                      select: {
                        storeName: true,
                        location: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const transformedOrders = orders.map((order) => {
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

      return {
        id: order.id,
        createdAt: order.createdAt.toISOString(),
        status: order.status,
        totalAmount: order.totalAmount,
        storeName,
        deliveryEstimate,
        items: order.items.map((item) => ({
          id: item.id,
          name: item.product.title,
          image: (item.product.images as string[])?.[0] || null,
          quantity: item.quantity,
          price: item.price,
        })),
      };
    });

    return NextResponse.json({ orders: transformedOrders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
