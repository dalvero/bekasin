// app/api/categories/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Category } from "@prisma/client";
export const dynamic = "force-dynamic";

export interface ApiCategoryResponseItem {
  id: string;
  name: string;
  slug: string;
}

export async function GET() {
  try {
    const categoriesFromDb = await prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    const transformedCategories: ApiCategoryResponseItem[] =
      categoriesFromDb.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
      }));

    return NextResponse.json(transformedCategories);
  } catch (error) {
    console.error("Error fetching categories API:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Gagal mengambil data kategori.";
    return NextResponse.json(
      {
        error: errorMessage,
        details:
          process.env.NODE_ENV === "development" ? String(error) : undefined,
      },
      { status: 500 }
    );
  }
}
