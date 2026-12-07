/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const flexible = searchParams.get("flexible") === "true";
    const all = searchParams.get("all") === "true";

    // Return all products for client-side filtering
    if (all) {
      const allProducts = await prisma.product.findMany({
        where: {
          isPublished: true,
          isSold: false,
        },
        select: {
          id: true,
          title: true,
          description: true,
          price: true,
          images: true,
          category: true,
          subcategory: true,
        },
        take: 1000,
        orderBy: {
          title: "asc",
        },
      });

      const transformedProducts = allProducts.map((product) => ({
        id: product.id,
        name: product.title,
        description: product.description,
        price: product.price,
        image:
          Array.isArray(product.images) && product.images.length > 0
            ? (product.images as string[])[0]
            : null,
        category: product.category,
        subcategory: product.subcategory,
      }));

      return NextResponse.json({
        products: transformedProducts,
        message: `Ditemukan ${allProducts.length} produk`,
      });
    }

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        {
          products: [],
          message: "Query pencarian tidak boleh kosong",
        },
        { status: 400 }
      );
    }

    // ALWAYS use flexible search (contains) - no more exact match
    const products = await prisma.product.findMany({
      where: {
        AND: [{ isPublished: true }, { isSold: false }],
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
          { category: { contains: query, mode: "insensitive" } },
          { subcategory: { contains: query, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        images: true,
        category: true,
        subcategory: true,
      },
      take: 50, // Increase limit
      orderBy: [
        // Prioritize exact title matches first
        {
          title: "asc",
        },
      ],
    });

    // Transform images from Json to string for frontend
    const transformedProducts = products.map((product) => ({
      id: product.id,
      name: product.title, // Map title to name for frontend
      description: product.description,
      price: product.price,
      image:
        Array.isArray(product.images) && product.images.length > 0
          ? (product.images as string[])[0]
          : null,
      category: product.category,
      subcategory: product.subcategory,
    }));

    return NextResponse.json({
      products: transformedProducts,
      message:
        products.length > 0
          ? `Ditemukan ${products.length} produk`
          : "Produk tidak ditemukan",
    });
  } catch (error) {
    console.error("Error searching products:", error);
    return NextResponse.json(
      {
        products: [],
        message: "Terjadi kesalahan saat mencari produk",
      },
      { status: 500 }
    );
  }
}
