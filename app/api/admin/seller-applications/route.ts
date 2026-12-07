// app/api/admin/seller-applications/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { SellerApplicationStatus, Prisma } from "@prisma/client";

export interface SellerApplicationListItem {
  userId: string;
  userName: string | null;
  userEmail: string | null;
  requestedStoreName: string | null;
  applicationDate: string;
}

export async function GET(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Unauthorized: Admin access required." },
      { status: 401 }
    );
  }
  const { searchParams } = new URL(request.url);
  const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
  const rawLimit = Number.parseInt(searchParams.get("limit") || "10", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 10;
  const skip = (page - 1) * limit;

  try {
    const whereCondition: Prisma.UserWhereInput = {
      sellerApplicationStatus: SellerApplicationStatus.PENDING,
    };

    const [applications, totalApplications] = await prisma.$transaction([
      prisma.user.findMany({
        where: whereCondition,
        select: {
          id: true,
          name: true,
          email: true,
          sellerApplicationData: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "asc",
        },
        skip: skip,
        take: limit,
      }),
      prisma.user.count({ where: whereCondition }),
    ]);

    const transformedApplications: SellerApplicationListItem[] =
      applications.map((appUser) => {
        let requestedStoreName: string | null = null;
        if (
          appUser.sellerApplicationData &&
          typeof appUser.sellerApplicationData === "object" &&
          !Array.isArray(appUser.sellerApplicationData)
        ) {
          requestedStoreName =
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (appUser.sellerApplicationData as any).requestedStoreName || null;
        }
        return {
          userId: appUser.id,
          userName: appUser.name,
          userEmail: appUser.email,
          requestedStoreName: requestedStoreName,
          applicationDate: appUser.createdAt.toISOString(),
        };
      });

    return NextResponse.json({
      data: transformedApplications,
      pagination: {
        page,
        limit,
        total: totalApplications,
        totalPages: Math.ceil(totalApplications / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching pending seller applications:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar aplikasi seller." },
      { status: 500 }
    );
  }
}
