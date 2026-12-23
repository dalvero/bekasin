import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma, Condition } from "@prisma/client";
import { extractFirstImage } from "@/lib/orders";
import { checkRateLimit } from "@/lib/rateLimit";
export const dynamic = "force-dynamic";

const MAX_SEARCH_LENGTH = 100;
const MAX_LOCATIONS = 5;
const MAX_PRICE_INT4 = 2_147_483_647;
const MAX_PAGE = 200;
const PUBLIC_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
};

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

const CONDITION_LABELS: Record<Condition, string> = {
  NEW_SEALED: "New Sealed",
  LIKE_NEW: "Like New",
  VERY_GOOD: "Very Good",
  GOOD: "Good",
  FAIR: "Fair",
};

const VALID_CONDITIONS = new Set<string>(Object.values(Condition));

export async function GET(request: NextRequest) {
  const limited = checkRateLimit(request, {
    limit: 60,
    windowMs: 60_000,
    prefix: "products",
  });
  if (limited) return limited;

  try {
    const { searchParams } = new URL(request.url);
    const searchQuery = (searchParams.get("search") || "")
      .trim()
      .slice(0, MAX_SEARCH_LENGTH);
    const categoryFilter = (searchParams.get("category") || "").trim().slice(0, 60);
    const conditionsFilter = (searchParams.get("conditions") || "").trim();
    const locationsFilter = (searchParams.get("locations") || "").trim();
    const minPriceRaw = searchParams.get("minPrice");
    const maxPriceRaw = searchParams.get("maxPrice");
    const sortParam = (searchParams.get("sort") || "newest").toLowerCase();
    const parsedLimit = parseInt(searchParams.get("limit") || "24", 10);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(60, Math.max(1, parsedLimit))
      : 24;
    const parsedPage = parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isFinite(parsedPage)
      ? Math.min(MAX_PAGE, Math.max(1, parsedPage))
      : 1;
    const getFilters = searchParams.get("getFilters") === "true";

    const andConditions: Prisma.ProductWhereInput[] = [
      { isPublished: true },
      { isSold: false },
    ];

    if (searchQuery) {
      andConditions.push({
        OR: [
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
        ],
      });
    }

    if (categoryFilter) {
      andConditions.push({
        category: {
          equals: categoryFilter,
          mode: Prisma.QueryMode.insensitive,
        },
      });
    }

    if (conditionsFilter) {
      const validValues = conditionsFilter
        .split(",")
        .map((c) => c.trim().toUpperCase())
        .filter((c) => VALID_CONDITIONS.has(c)) as Condition[];
      if (validValues.length > 0) {
        andConditions.push({ condition: { in: validValues } });
      }
    }

    if (locationsFilter) {
      const locations = locationsFilter
        .split(",")
        .map((loc) => loc.trim().slice(0, 60))
        .filter(Boolean)
        .slice(0, MAX_LOCATIONS);
      if (locations.length > 0) {
        andConditions.push({
          OR: locations.flatMap((loc) => [
            {
              locationCity: {
                contains: loc,
                mode: Prisma.QueryMode.insensitive,
              },
            },
            {
              locationProvince: {
                contains: loc,
                mode: Prisma.QueryMode.insensitive,
              },
            },
          ]),
        });
      }
    }

    const minPrice = minPriceRaw !== null && minPriceRaw !== "" ? Number(minPriceRaw) : NaN;
    const maxPrice = maxPriceRaw !== null && maxPriceRaw !== "" ? Number(maxPriceRaw) : NaN;
    if (
      (Number.isFinite(minPrice) && minPrice >= 0) ||
      (Number.isFinite(maxPrice) && maxPrice >= 0)
    ) {
      const priceFilter: Prisma.IntFilter = {};
      if (Number.isFinite(minPrice) && minPrice >= 0) {
        priceFilter.gte = Math.min(MAX_PRICE_INT4, Math.floor(minPrice));
      }
      if (Number.isFinite(maxPrice) && maxPrice >= 0) {
        priceFilter.lte = Math.min(MAX_PRICE_INT4, Math.floor(maxPrice));
      }
      andConditions.push({ price: priceFilter });
    }

    const whereCondition: Prisma.ProductWhereInput = { AND: andConditions };

    // Hitung opsi filter asli dari database bila diminta
    let filterData = null;
    if (getFilters) {
      const baseAnd: Prisma.ProductWhereInput[] = [
        { isPublished: true },
        { isSold: false },
      ];
      if (searchQuery) {
        baseAnd.push({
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
        });
      }
      const baseWhere: Prisma.ProductWhereInput = { AND: baseAnd };

      const [conditionCounts, locationCounts, categoryCounts] =
        await Promise.all([
          prisma.product.groupBy({
            by: ["condition"],
            where: baseWhere,
            _count: { condition: true },
          }),
          prisma.product.groupBy({
            by: ["locationCity"],
            where: { AND: [...baseAnd, { locationCity: { not: null } }] },
            _count: { locationCity: true },
          }),
          prisma.product.groupBy({
            by: ["category"],
            where: baseWhere,
            _count: { category: true },
          }),
        ]);

      filterData = {
        conditions: conditionCounts.map((item) => ({
          id: item.condition,
          name: CONDITION_LABELS[item.condition] || item.condition,
          count: item._count?.condition || 0,
          checked: false,
        })),
        locations: locationCounts
          .filter((item) => item.locationCity)
          .slice(0, 12)
          .map((item) => ({
            id: item.locationCity as string,
            name: item.locationCity as string,
            count: item._count?.locationCity || 0,
            checked: false,
          })),
        categories: categoryCounts
          .filter((item) => item.category)
          .map((item) => ({
            id: item.category,
            name: item.category,
            count: item._count?.category || 0,
          })),
      };
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
      { createdAt: "desc" },
    ];
    if (sortParam === "popular") {
      orderBy = [{ views: "desc" }, { createdAt: "desc" }];
    } else if (sortParam === "price_asc") {
      orderBy = [{ price: "asc" }, { createdAt: "desc" }];
    } else if (sortParam === "price_desc") {
      orderBy = [{ price: "desc" }, { createdAt: "desc" }];
    }

    const productsFromDb = await prisma.product.findMany({
      where: whereCondition,
      orderBy,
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
      skip: (page - 1) * limit,
      take: limit + 1,
    });

    const hasMore = productsFromDb.length > limit;
    const pageRows = hasMore ? productsFromDb.slice(0, limit) : productsFromDb;

    const transformedProducts: TransformedProductListItem[] =
      pageRows.map((product) => {
        const thumbUrl = extractFirstImage(product.images);
        const sellerName =
          product.seller.storeProfile?.storeName ||
          product.seller.name ||
          "Penjual Terpercaya";
        const sellerLogo =
          product.seller.storeProfile?.logoUrl ||
          product.seller.image ||
          "/images/default-store-logo.png";

        return {
          id: product.id,
          title: product.title,
          slug: product.id,
          price: product.price,
          images: thumbUrl
            ? [{ id: `${product.id}-thumb-0`, url: thumbUrl }]
            : [],
          category: product.category,
          condition: product.condition,
          locationCity: product.locationCity,
          locationProvince: product.locationProvince,
          sellerInfo: {
            id: product.seller.id,
            name: sellerName,
            logoUrl: sellerLogo,
            storeSlug: product.seller.storeProfile?.slug,
          },
        };
      });

    return NextResponse.json(
      {
        data: transformedProducts,
        pagination: { page, limit, hasMore },
        ...(filterData && { filters: filterData }),
      },
      { headers: PUBLIC_CACHE_HEADERS }
    );
  } catch (error) {
    console.error("Error fetching public products API:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data produk." },
      { status: 500 }
    );
  }
}
