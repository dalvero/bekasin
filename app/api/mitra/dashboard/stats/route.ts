import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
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
    });

    if (!user) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    const partner = await prisma.partner.findUnique({
      where: { userId: user.id },
      include: {
        _count: {
          select: {
            works: true,
            reviews: true,
          },
        },
        works: {
          take: 5,
          orderBy: {
            createdAt: "desc",
          },
        },
        reviews: {
          take: 5,
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Anda belum terdaftar sebagai mitra" },
        { status: 404 }
      );
    }

    const averageRating = await prisma.review.aggregate({
      where: {
        Partner: {
          some: {
            id: partner.id,
          },
        },
      },
      _avg: {
        rating: true,
      },
    });

    const totalViews = await prisma.partnerWork.aggregate({
      where: {
        partnerId: partner.id,
      },
      _sum: {
        views: true,
      },
    });

    return NextResponse.json({
      stats: {
        totalWorks: partner._count.works,
        totalReviews: partner._count.reviews,
        averageRating: averageRating._avg.rating || 0,
        totalViews: totalViews._sum.views || 0,
      },
      recentWorks: partner.works,
      recentReviews: partner.reviews,
    });
  } catch (error) {
    console.error("Error fetching partner stats:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat statistik" },
      { status: 500 }
    );
  }
}
