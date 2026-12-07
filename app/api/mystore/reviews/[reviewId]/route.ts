// app/api/mystore/reviews/[reviewId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { reviewId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reviewId } = params;

    const review = await prisma.review.findFirst({
      where: {
        id: reviewId,
        product: {
          sellerId: session.user.id,
        },
      },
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
    });

    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    const formattedReview = {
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
    };

    return NextResponse.json({
      success: true,
      review: formattedReview,
    });
  } catch (error) {
    console.error("Error fetching review:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
