import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { extractFirstImage } from "@/lib/orders";
import { checkRateLimit } from "@/lib/rateLimit";
export const dynamic = "force-dynamic";

const PUBLIC_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
};

export async function GET(request: NextRequest) {
  const limited = checkRateLimit(request, {
    limit: 60,
    windowMs: 60_000,
    prefix: "products-search",
  });
  if (limited) return limited;

  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q")?.trim() || "").slice(0, 100);
    const all = searchParams.get("all") === "true";

    // Kembalikan semua produk aktif untuk filter di client (mis. pencarian di peta)
    if (all) {
      const allProducts = await prisma.product.findMany({
        where: { isPublished: true, isSold: false },
        select: {
          id: true,
          title: true,
          description: true,
          price: true,
          images: true,
          category: true,
          subcategory: true,
        },
        take: 200,
        orderBy: { title: "asc" },
      });

      const transformedProducts = allProducts.map((product) => ({
        id: product.id,
        name: product.title,
        description: product.description,
        price: product.price,
        image: extractFirstImage(product.images),
        category: product.category,
        subcategory: product.subcategory,
      }));

      return NextResponse.json(
        {
          products: transformedProducts,
          message: `Ditemukan ${allProducts.length} produk`,
        },
        { headers: PUBLIC_CACHE_HEADERS }
      );
    }

    if (!query) {
      return NextResponse.json(
        {
          products: [],
          message: "Query pencarian tidak boleh kosong",
        },
        { status: 400 }
      );
    }

    const products = await prisma.product.findMany({
      where: {
        isPublished: true,
        isSold: false,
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
      take: 50,
      orderBy: [{ title: "asc" }],
    });

    const transformedProducts = products.map((product) => ({
      id: product.id,
      name: product.title,
      description: product.description,
      price: product.price,
      image: extractFirstImage(product.images),
      category: product.category,
      subcategory: product.subcategory,
    }));

    return NextResponse.json(
      {
        products: transformedProducts,
        message:
          products.length > 0
            ? `Ditemukan ${products.length} produk`
            : "Produk tidak ditemukan",
      },
      { headers: PUBLIC_CACHE_HEADERS }
    );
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
