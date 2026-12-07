/* eslint-disable @typescript-eslint/no-unused-vars */
// app/api/mystore/reviews/stats/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sellerId = session.user.id;

    const reviews = await prisma.review.findMany({
      where: {
        product: {
          sellerId,
        },
      },
      select: {
        id: true,
        rating: true,
        response: true,
        createdAt: true,
      },
    });

    const totalReviews = reviews.length;
    const totalResponses = reviews.filter((r) => r.response).length;
    const responseRate =
      totalReviews > 0 ? (totalResponses / totalReviews) * 100 : 0;

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalReviews > 0 ? totalRating / totalReviews : 0;

    const ratingDistribution = {
      1: reviews.filter((r) => r.rating === 1).length,
      2: reviews.filter((r) => r.rating === 2).length,
      3: reviews.filter((r) => r.rating === 3).length,
      4: reviews.filter((r) => r.rating === 4).length,
      5: reviews.filter((r) => r.rating === 5).length,
    };

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentReviews = reviews.filter((r) => r.createdAt >= thirtyDaysAgo);
    const recentReviewsCount = recentReviews.length;

    const pendingResponses = reviews.filter((r) => !r.response).length;

    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const monthReviews = reviews.filter(
        (r) => r.createdAt >= monthStart && r.createdAt <= monthEnd
      );

      const monthAvgRating =
        monthReviews.length > 0
          ? monthReviews.reduce((sum, r) => sum + r.rating, 0) /
            monthReviews.length
          : 0;

      monthlyTrend.push({
        month: date.toLocaleDateString("id-ID", {
          month: "short",
          year: "numeric",
        }),
        count: monthReviews.length,
        averageRating: Math.round(monthAvgRating * 10) / 10,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalReviews,
          averageRating: Math.round(averageRating * 10) / 10,
          responseRate: Math.round(responseRate),
          pendingResponses,
          recentReviewsCount,
        },
        ratingDistribution,
        monthlyTrend,
      },
    });
  } catch (error) {
    console.error("Error fetching review stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
