// app/api/admin/stats/route.ts
import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [
      totalUsers,
      totalProducts,
      gmvAggregate,
      pendingSellerApps,
      pendingPartnerApps,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.aggregate({
        where: {
          status: {
            notIn: ["CANCELLED", "REFUNDED"],
          },
        },
        _sum: {
          totalAmount: true,
        },
      }),
      prisma.user.count({
        where: {
          sellerApplicationStatus: "PENDING",
        },
      }),
      prisma.partner.count({
        where: {
          status: "PENDING",
        },
      }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalProducts,
      totalGmv: gmvAggregate._sum.totalAmount || 0,
      pendingSellerApps,
      pendingPartnerApps,
      pendingApplications: pendingSellerApps + pendingPartnerApps,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
