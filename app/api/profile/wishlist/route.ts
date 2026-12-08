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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🔥 FIX: Ambil user ID dari database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const wishlistItems = await prisma.wishlistItem.findMany({
      where: {
        userId: user.id, // 🔥 GANTI DARI session.user.email
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            images: true,
            price: true,
            stock: true,
          },
        },
      },
      orderBy: {
        addedAt: "desc",
      },
    });

    if (!wishlistItems || wishlistItems.length === 0) {
      return NextResponse.json({
        wishlist: [],
        message: "Wishlist masih kosong",
      });
    }

    const transformedWishlist = wishlistItems.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.product.title,
      productImage: getFirstImage(item.product.images),
      price: item.product.price,
      stock: item.product.stock,
      addedAt: item.addedAt.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    }));

    return NextResponse.json({ wishlist: transformedWishlist });
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    return NextResponse.json(
      { error: "Failed to fetch wishlist" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🔥 Ambil user ID dari database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { productId } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Cek apakah produk ada
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Cek apakah sudah ada di wishlist
    const existingItem = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId: productId,
        },
      },
    });

    if (existingItem) {
      return NextResponse.json(
        { error: "Product already in wishlist" },
        { status: 400 }
      );
    }

    // Tambahkan ke wishlist
    const wishlistItem = await prisma.wishlistItem.create({
      data: {
        userId: user.id,
        productId: productId,
      },
    });

    return NextResponse.json({
      message: "Product added to wishlist",
      wishlistItem,
    });
  } catch (error) {
    console.error("Error adding to wishlist:", error);
    return NextResponse.json(
      { error: "Failed to add to wishlist" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🔥 FIX: Ambil user ID dari database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const productId = searchParams.get("productId");

    if (!id && !productId) {
      return NextResponse.json(
        { error: "Wishlist item ID or Product ID is required" },
        { status: 400 }
      );
    }

    let existingItem;

    if (productId) {
      // Hapus berdasarkan productId
      existingItem = await prisma.wishlistItem.findFirst({
        where: {
          userId: user.id, // 🔥 GANTI DARI session.user.email
          productId: productId,
        },
      });
    } else {
      // Hapus berdasarkan ID item wishlist
      existingItem = await prisma.wishlistItem.findFirst({
        where: {
          id: id!,
          userId: user.id, // 🔥 GANTI DARI session.user.email
        },
      });
    }

    if (!existingItem) {
      return NextResponse.json(
        { error: "Wishlist item not found" },
        { status: 404 }
      );
    }

    await prisma.wishlistItem.delete({
      where: { id: existingItem.id },
    });

    return NextResponse.json({
      message: "Item berhasil dihapus dari wishlist",
    });
  } catch (error) {
    console.error("Error deleting wishlist item:", error);
    return NextResponse.json(
      { error: "Failed to delete wishlist item" },
      { status: 500 }
    );
  }
}
