import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");

    if (!productId) {
      return NextResponse.json(
        {
          stores: [],
          product: null,
          message: "Product ID harus disediakan",
        },
        { status: 400 }
      );
    }

    // Cari produk beserta info penjual
    const product = await prisma.product.findUnique({
      where: {
        id: productId,
        isPublished: true,
        isSold: false,
      },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        images: true,
        seller: {
          select: {
            id: true,
            storeProfile: {
              select: {
                id: true,
                userId: true,
                storeName: true,
                slug: true,
                logoUrl: true,
                bannerUrl: true,
                location: true,
                latitude: true,
                longitude: true,
              },
            },
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        {
          stores: [],
          product: null,
          message: "Produk tidak ditemukan",
        },
        { status: 404 }
      );
    }

    // Ubah format data produk
    const transformedProduct = {
      id: product.id,
      name: product.title,
      description: product.description,
      price: product.price,
      image:
        Array.isArray(product.images) && product.images.length > 0
          ? (product.images as string[])[0]
          : null,
    };

    // Ambil toko dari penjual
    const stores = [];
    if (
      product.seller.storeProfile &&
      product.seller.storeProfile.latitude &&
      product.seller.storeProfile.longitude
    ) {
      stores.push({
        id: product.seller.storeProfile.id,
        userId: product.seller.storeProfile.userId,
        storeName: product.seller.storeProfile.storeName,
        location: product.seller.storeProfile.location || "",
        latitude: product.seller.storeProfile.latitude,
        longitude: product.seller.storeProfile.longitude,
        logoUrl: product.seller.storeProfile.logoUrl || "",
        bannerUrl: product.seller.storeProfile.bannerUrl || "",
        slug: product.seller.storeProfile.slug,
      });
    }

    return NextResponse.json({
      stores,
      product: transformedProduct,
      message:
        stores.length > 0
          ? `Ditemukan ${stores.length} toko yang menjual "${product.title}"`
          : `Tidak ada toko yang menjual "${product.title}"`,
    });
  } catch (error) {
    console.error("Error getting stores by product:", error);
    return NextResponse.json(
      {
        stores: [],
        product: null,
        message: "Terjadi kesalahan saat mencari toko",
      },
      { status: 500 }
    );
  }
}
