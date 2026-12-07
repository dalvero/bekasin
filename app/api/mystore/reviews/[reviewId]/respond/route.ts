// app/api/mystore/reviews/[reviewId]/respond/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: { reviewId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reviewId } = params;
    const { response } = await request.json();

    if (!response || response.trim().length === 0) {
      return NextResponse.json(
        { error: "Response cannot be empty" },
        { status: 400 }
      );
    }

    if (response.trim().length > 1000) {
      return NextResponse.json(
        { error: "Response cannot exceed 1000 characters" },
        { status: 400 }
      );
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        id: reviewId,
        product: {
          sellerId: session.user.id,
        },
      },
    });

    if (!existingReview) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    const updatedReview = await prisma.review.update({
      where: { id: reviewId },
      data: { response: response.trim() },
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

    const formattedReview = {
      id: updatedReview.id,
      productId: updatedReview.productId,
      productName: updatedReview.product.title,
      productImage: Array.isArray(updatedReview.product.images)
        ? updatedReview.product.images[0]
        : JSON.parse(updatedReview.product.images as string)[0],
      customerId: updatedReview.customerId,
      customerName: updatedReview.User.name,
      customerImage: updatedReview.User.image,
      rating: updatedReview.rating,
      comment: updatedReview.comment,
      images: updatedReview.images,
      response: updatedReview.response,
      createdAt: updatedReview.createdAt,
      updatedAt: updatedReview.updatedAt,
    };

    return NextResponse.json({
      success: true,
      message: "Response submitted successfully",
      review: formattedReview,
    });
  } catch (error) {
    console.error("Error submitting response:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
