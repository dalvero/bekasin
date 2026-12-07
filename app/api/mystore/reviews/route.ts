/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/mystore/reviews/route.ts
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

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const rating = searchParams.get("rating");
    const responded = searchParams.get("responded");
    const search = searchParams.get("search");

    const skip = (page - 1) * limit;

    const whereClause: any = {
      product: {
        sellerId: session.user.id,
      },
    };

    if (rating) {
      whereClause.rating = parseInt(rating);
    }

    if (responded === "true") {
      whereClause.response = { not: null };
    } else if (responded === "false") {
      whereClause.response = null;
    }

    if (search) {
      whereClause.OR = [
        { comment: { contains: search, mode: "insensitive" } },
        { product: { title: { contains: search, mode: "insensitive" } } },
        { User: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [reviews, totalCount] = await Promise.all([
      prisma.review.findMany({
        where: whereClause,
        include: {
          product: {
            select: {
              id: true,
              title: true,
              images: true,
            },
          },
          User: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.review.count({ where: whereClause }),
    ]);

    // Format response
    const formattedReviews = reviews.map((review) => ({
      id: review.id,
      productId: review.productId,
      productName: review.product.title,
      productImage: Array.isArray(review.product.images)
        ? review.product.images[0]
        : JSON.parse(review.product.images as string)[0],
      customerId: review.customerId,
      customerName: review.User.name,
      customerImage: review.User.image,
      rating: review.rating,
      comment: review.comment,
      images: review.images,
      response: review.response,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
    }));

    return NextResponse.json({
      success: true,
      data: {
        reviews: formattedReviews,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasNextPage: page < Math.ceil(totalCount / limit),
          hasPreviousPage: page > 1,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
