// app/api/search/suggestions/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length < 2) {
      return NextResponse.json({
        suggestions: [],
        message: "Query minimal 2 karakter",
      });
    }

    const trimmedQuery = query.trim();

    // Ambil judul dan kategori unik yang cocok dengan query
    const [titleSuggestions, categorySuggestions] = await Promise.all([
      // Saran judul - ambil produk dengan judul yang cocok
      prisma.product.findMany({
        where: {
          AND: [
            { isPublished: true },
            { isSold: false },
            { title: { contains: trimmedQuery, mode: "insensitive" } },
          ],
        },
        select: {
          title: true,
        },
        distinct: ["title"],
        take: 5,
        orderBy: {
          title: "asc",
        },
      }),

      // Saran kategori - ambil kategori unik
      prisma.product.findMany({
        where: {
          AND: [
            { isPublished: true },
            { isSold: false },
            { category: { contains: trimmedQuery, mode: "insensitive" } },
          ],
        },
        select: {
          category: true,
        },
        distinct: ["category"],
        take: 3,
        orderBy: {
          category: "asc",
        },
      }),
    ]);

    // Gabungkan dan format saran
    const suggestions = [
      // Tambah saran judul
      ...titleSuggestions.map((product) => ({
        text: product.title,
        type: "product" as const,
        query: product.title,
      })),
      // Tambah saran kategori
      ...categorySuggestions.map((product) => ({
        text: product.category,
        type: "category" as const,
        query: product.category,
      })),
    ];

    // Hapus duplikat dan batasi maksimal 6 saran
    const uniqueSuggestions = suggestions
      .filter(
        (suggestion, index, self) =>
          index ===
          self.findIndex(
            (s) => s.text.toLowerCase() === suggestion.text.toLowerCase()
          )
      )
      .slice(0, 6);

    return NextResponse.json({
      suggestions: uniqueSuggestions,
      message: `Ditemukan ${uniqueSuggestions.length} saran pencarian`,
    });
  } catch (error) {
    console.error("Error fetching search suggestions:", error);
    return NextResponse.json(
      {
        suggestions: [],
        message: "Terjadi kesalahan saat mengambil saran pencarian",
      },
      { status: 500 }
    );
  }
}
