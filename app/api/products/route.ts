import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma, Condition } from "@prisma/client";
export const dynamic = "force-dynamic";

interface TransformedProductListItem {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: { id: string; url: string }[];
  category: string;
  condition: Condition;
  locationCity: string | null;
  locationProvince: string | null;
  sellerInfo: {
    id: string;
    name: string;
    logoUrl: string | null;
    storeSlug?: string | null;
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const searchQuery = searchParams.get("search") || "";
    const categoryFilter = searchParams.get("category");
    const conditionsFilter = searchParams.get("conditions");
    const locationsFilter = searchParams.get("locations");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const limit = parseInt(searchParams.get("limit") || "24", 10);
    const getFilters = searchParams.get("getFilters") === "true";

    const whereCondition: Prisma.ProductWhereInput = {
      isPublished: true,
      isSold: false,
    };

    if (searchQuery) {
      whereCondition.OR = [
        {
          title: { contains: searchQuery, mode: Prisma.QueryMode.insensitive },
        },
        {
          description: {
            contains: searchQuery,
            mode: Prisma.QueryMode.insensitive,
          },
        },
        {
          category: {
            contains: searchQuery,
            mode: Prisma.QueryMode.insensitive,
          },
        },
        {
          brand: { contains: searchQuery, mode: Prisma.QueryMode.insensitive },
        },
      ];
    }

    if (categoryFilter) {
      whereCondition.category = {
        equals: categoryFilter,
        mode: Prisma.QueryMode.insensitive,
      };
    }

    if (conditionsFilter) {
      const conditionValues = conditionsFilter
        .split(",")
        .map((c) => c.toUpperCase()) as Condition[];
      whereCondition.condition = { in: conditionValues };
    }

    if (locationsFilter) {
      const locations = locationsFilter.split(",");
      if (!whereCondition.OR) whereCondition.OR = [];
      whereCondition.OR.push(
        ...locations.map((loc) => ({
          locationCity: { contains: loc, mode: Prisma.QueryMode.insensitive },
        })),
        ...locations.map((loc) => ({
          locationProvince: {
            contains: loc,
            mode: Prisma.QueryMode.insensitive,
          },
        }))
      );
    }

    if (minPrice || maxPrice) {
      whereCondition.price = {};
      if (minPrice) whereCondition.price.gte = parseInt(minPrice);
      if (maxPrice) whereCondition.price.lte = parseInt(maxPrice);
    }

    // Get filter counts if requested
    let filterData = null;
    if (getFilters) {
      const baseWhere: Prisma.ProductWhereInput = {
        isPublished: true,
        isSold: false,
        ...(searchQuery && {
          OR: [
            {
              title: {
                contains: searchQuery,
                mode: Prisma.QueryMode.insensitive,
              },
            },
            {
              description: {
                contains: searchQuery,
                mode: Prisma.QueryMode.insensitive,
              },
            },
            {
              category: {
                contains: searchQuery,
                mode: Prisma.QueryMode.insensitive,
              },
            },
            {
              brand: {
                contains: searchQuery,
                mode: Prisma.QueryMode.insensitive,
              },
            },
          ],
        }),
        ...(categoryFilter && {
          category: {
            equals: categoryFilter,
            mode: Prisma.QueryMode.insensitive,
          },
        }),
      };

      const [conditionCounts, locationCounts] = await Promise.all([
        prisma.product.groupBy({
          by: ["condition"],
          where: baseWhere,
          _count: { condition: true },
        }),
        prisma.product.groupBy({
          by: ["locationCity"],
          where: { ...baseWhere, locationCity: { not: null } },
          _count: { locationCity: true },
        }),
      ]);

      filterData = {
        conditions: conditionCounts.map((item) => ({
          id: item.condition.toLowerCase(),
          name:
            item.condition === Condition.NEW_SEALED
              ? "Baru"
              : item.condition === Condition.LIKE_NEW
                ? "Seperti Baru"
                : item.condition === Condition.GOOD
                  ? "Baik"
                  : "Bekas",
          count: item._count?.condition || 0,
          checked: false,
        })),
        locations: locationCounts.slice(0, 10).map((item) => ({
          id: item.locationCity?.toLowerCase() || "",
          name: item.locationCity || "",
          count: item._count?.locationCity || 0,
          checked: false,
        })),
      };
    }

    const productsFromDb = await prisma.product.findMany({
      where: whereCondition,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        price: true,
        images: true,
        category: true,
        condition: true,
        locationCity: true,
        locationProvince: true,

        seller: {
          select: {
            id: true,
            name: true,
            image: true,
            storeProfile: {
              select: {
                storeName: true,
                slug: true,
                logoUrl: true,
              },
            },
          },
        },
      },
      take: limit,
    });

    const transformedProducts: TransformedProductListItem[] =
      productsFromDb.map((product) => {
        let parsedImages: string[] = [];
        if (
          product.images &&
          typeof product.images === "object" &&
          !Array.isArray(product.images) &&
          product.images !== null
        ) {
        } else if (Array.isArray(product.images)) {
          parsedImages = product.images.filter(
            (img) => typeof img === "string"
          ) as string[];
        } else if (typeof product.images === "string") {
          try {
            const temp = JSON.parse(product.images);
            if (Array.isArray(temp))
              parsedImages = temp.filter((img) => typeof img === "string");
          } catch {}
        }

        const sellerName =
          product.seller.storeProfile?.storeName ||
          product.seller.name ||
          "Penjual Terpercaya";

        const sellerLogo =
          product.seller.storeProfile?.logoUrl ||
          product.seller.image ||
          "/images/default-store-logo.png";

        const storeSlug = product.seller.storeProfile?.slug;

        return {
          id: product.id,
          title: product.title,
          slug: product.id,
          price: product.price,
          images: parsedImages
            .slice(0, 1)
            .map((url, index) => ({ id: `${product.id}-thumb-${index}`, url })),
          category: product.category,
          condition: product.condition,
          locationCity: product.locationCity,
          locationProvince: product.locationProvince,
          sellerInfo: {
            id: product.seller.id,
            name: sellerName,
            logoUrl: sellerLogo,
            storeSlug: storeSlug,
          },
        };
      });

    const response = {
      data: transformedProducts,
      ...(filterData && { filters: filterData }),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching public products API (route.ts):", error);
    const errorMessage =
      error instanceof Error ? error.message : "Gagal mengambil data produk.";
    return NextResponse.json(
      {
        error: errorMessage,
        details: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 }
    );
  }
}
