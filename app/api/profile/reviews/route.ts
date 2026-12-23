import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

const getFirstImage = (images: Prisma.JsonValue | null): string => {
  if (!images) return "/img/default.jpg";
  if (Array.isArray(images)) return images[0]?.toString() || "/img/default.jpg";
  if (typeof images === "object") {
    const values = Object.values(images);
    return values.length > 0
      ? values[0]?.toString() || "/img/default.jpg"
      : "/img/default.jpg";
  }
  return "/img/default.jpg";
};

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

    const reviews = await prisma.review.findMany({
      where: {
        customerId: user.id,
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            images: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!reviews || reviews.length === 0) {
      return NextResponse.json({
        reviews: [],
        message: "Belum ada ulasan",
      });
    }

    const transformedReviews = reviews.map((review) => ({
      id: review.id,
      productId: review.productId,
      productName: review.product.title,
      productImage: getFirstImage(review.product.images),
      rating: review.rating,
      comment: review.comment || "",
      dateReviewed: review.createdAt.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    }));

    return NextResponse.json({ reviews: transformedReviews });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat ulasan" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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
      select: { id: true, email: true },
    });
    if (!user) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const productId =
      typeof body?.productId === "string" ? body.productId.trim() : "";
    const rating = Number(body?.rating);
    const comment =
      typeof body?.comment === "string" ? body.comment.trim() : "";

    if (!productId) {
      return NextResponse.json(
        { error: "Produk tidak valid." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating harus berupa angka 1 sampai 5." },
        { status: 400 }
      );
    }
    if (comment.length < 3 || comment.length > 1000) {
      return NextResponse.json(
        { error: "Ulasan harus 3 sampai 1000 karakter." },
        { status: 400 }
      );
    }

    const hasCompletedOrder = await prisma.order.findFirst({
      where: {
        userEmail: session.user.email,
        status: { equals: "COMPLETED", mode: "insensitive" },
        items: { some: { productId } },
      },
      select: { id: true },
    });
    if (!hasCompletedOrder) {
      return NextResponse.json(
        { error: "Anda hanya dapat mengulas produk dari pesanan yang selesai." },
        { status: 403 }
      );
    }

    const existing = await prisma.review.findFirst({
      where: { productId, customerId: user.id },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Anda sudah pernah mengulas produk ini." },
        { status: 409 }
      );
    }

    const review = await prisma.review.create({
      data: {
        productId,
        customerId: user.id,
        rating,
        comment,
      },
      include: {
        product: {
          select: { id: true, title: true, images: true },
        },
      },
    });

    return NextResponse.json(
      {
        review: {
          id: review.id,
          productId: review.productId,
          productName: review.product.title,
          productImage: getFirstImage(review.product.images),
          rating: review.rating,
          comment: review.comment,
          dateReviewed: review.createdAt.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan ulasan" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Anda harus login terlebih dahulu" },
        { status: 401 }
      );
    }

    const data = await request.json();
    const { id, rating, comment } = data;

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        id,
        customerId: user.id,
      },
    });

    if (!existingReview) {
      return NextResponse.json(
        { error: "Ulasan tidak ditemukan" },
        { status: 404 }
      );
    }

    const review = await prisma.review.update({
      where: { id },
      data: {
        rating,
        comment,
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            images: true,
          },
        },
      },
    });

    const transformedReview = {
      id: review.id,
      productId: review.productId,
      productName: review.product.title,
      productImage: getFirstImage(review.product.images),
      rating: review.rating,
      comment: review.comment || "",
      dateReviewed: review.createdAt.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    };

    return NextResponse.json({ review: transformedReview });
  } catch (error) {
    console.error("Error updating review:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui ulasan" },
      { status: 500 }
    );
  }
}
