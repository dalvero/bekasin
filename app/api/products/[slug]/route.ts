// app/api/products/[slug]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type {
  Condition,
  ProductVariant as PrismaDbProductVariant,
} from "@prisma/client";

interface FrontendReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: {
    name: string | null;
    image: string | null;
  };
}
interface FrontendVariantOption {
  id: string;
  name: string;
  additionalPrice: number;
  image: string | null;
  stock: number;
}
interface FrontendVariantGroup {
  name: string;
  options: FrontendVariantOption[];
}
interface ProductDetailResponse {
  id: string;
  title: string;
  description: string;
  price: number;
  condition: Condition;
  category: string;
  subcategory?: string | null;
  images: { id: string; url: string }[];
  stock: number;
  isPublished: boolean;
  isSold: boolean;
  locationCity?: string | null;
  locationProvince?: string | null;
  meetupAvailable: boolean;
  brand?: string | null;
  yearOfPurchase?: number | null;
  usageDuration?: string | null;
  reasonForSelling?: string | null;
  defects?: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  soldAt?: string | null;
  views: number;
  variants?: FrontendVariantGroup[];
  store: {
    id: string;
    name: string;
    logo: string | null;
    slug?: string | null;
    locationCity?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    contactInfo?: any;
  };
  rating: number;
  reviewCount: number;
  reviewsData?: FrontendReviewItem[];
}

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug: productIdOrSlug } = params;

  if (!productIdOrSlug) {
    return NextResponse.json(
      { error: "Product ID atau Slug diperlukan" },
      { status: 400 }
    );
  }

  try {
    // Ganti bagian query Prisma di line sekitar 82-102:

    const productFromDb = await prisma.product.findUnique({
      where: {
        id: productIdOrSlug,
        isPublished: true,
        isSold: false,
      },
      include: {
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
                location: true,
                latitude: true,
                longitude: true,
                contactInfo: true, // TAMBAHIN INI!
              },
            },
          },
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            response: true,
            createdAt: true,
            User: {
              select: {
                name: true,
                image: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        },
        variants: {
          select: {
            id: true,
            optionName: true,
            optionValue: true,
            image: true,
            additionalPrice: true,
            stock: true,
          },
        },
      },
    });

    if (!productFromDb) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan atau tidak tersedia" },
        { status: 404 }
      );
    }

    let parsedImages: string[] = [];
    if (
      productFromDb.images &&
      typeof productFromDb.images === "object" &&
      !Array.isArray(productFromDb.images) &&
      productFromDb.images !== null
    ) {
    } else if (Array.isArray(productFromDb.images)) {
      parsedImages = productFromDb.images.filter(
        (img) => typeof img === "string"
      ) as string[];
    } else if (typeof productFromDb.images === "string") {
      try {
        const temp = JSON.parse(productFromDb.images);
        if (Array.isArray(temp))
          parsedImages = temp.filter((img) => typeof img === "string");
      } catch {}
    }

    let averageRating = 0;
    const reviewCount = productFromDb.reviews.length;
    if (reviewCount > 0) {
      const totalRating = productFromDb.reviews.reduce(
        (sum, review) => sum + review.rating,
        0
      );
      averageRating = parseFloat((totalRating / reviewCount).toFixed(1));
    }

    const storeName =
      productFromDb.seller.storeProfile?.storeName ||
      productFromDb.seller.name ||
      "Nama Toko Default";

    const storeLogo =
      productFromDb.seller.storeProfile?.logoUrl ||
      productFromDb.seller.image ||
      "/img/profile/1.png";

    const storeSlug = productFromDb.seller.storeProfile?.slug;
    const storeLocationCity =
      productFromDb.seller.storeProfile?.location || productFromDb.locationCity;
    const storeLongitude = productFromDb.seller.storeProfile?.longitude || null;
    const storeLatitude = productFromDb.seller.storeProfile?.latitude || null;

    let transformedVariants: FrontendVariantGroup[] | undefined = undefined;
    if (productFromDb.variants && productFromDb.variants.length > 0) {
      transformedVariants = productFromDb.variants.reduce((acc, variant) => {
        let group = acc.find((g) => g.name === variant.optionName);
        if (!group) {
          group = { name: variant.optionName, options: [] };
          acc.push(group);
        }
        group.options.push({
          id: variant.id,
          name: variant.optionValue,
          additionalPrice: variant.additionalPrice,
          image: variant.image,
          stock: variant.stock ?? 0,
        });
        return acc;
      }, [] as FrontendVariantGroup[]);
    }

    const session = await getServerSession(authOptions);
    const shouldIncrementView = session?.user?.id !== productFromDb.seller.id;
    if (shouldIncrementView) {
      prisma.product
        .update({
          where: { id: productFromDb.id },
          data: { views: { increment: 1 } },
        })
        .catch((err) => console.error("Failed to increment product views:", err));
    }

    const responseData: ProductDetailResponse = {
      id: productFromDb.id,
      title: productFromDb.title,
      description: productFromDb.description,
      price: productFromDb.price,
      condition: productFromDb.condition,
      category: productFromDb.category,
      subcategory: productFromDb.subcategory,
      images: parsedImages.map((url, index) => ({
        id: `${productFromDb.id}-img-${index}`,
        url,
      })),
      stock: productFromDb.stock,
      isPublished: productFromDb.isPublished,
      isSold: productFromDb.isSold,
      locationCity: productFromDb.locationCity,
      locationProvince: productFromDb.locationProvince,
      meetupAvailable: productFromDb.meetupAvailable,
      brand: productFromDb.brand,
      yearOfPurchase: productFromDb.yearOfPurchase,
      usageDuration: productFromDb.usageDuration,
      reasonForSelling: productFromDb.reasonForSelling,
      defects: productFromDb.defects,
      createdAt: productFromDb.createdAt.toISOString(),
      updatedAt: productFromDb.updatedAt.toISOString(),
      publishedAt: productFromDb.publishedAt
        ? productFromDb.publishedAt.toISOString()
        : null,
      soldAt: productFromDb.soldAt ? productFromDb.soldAt.toISOString() : null,
      views: productFromDb.views + (shouldIncrementView ? 1 : 0),
      variants: transformedVariants,
      store: {
        id: productFromDb.seller.id,
        name: storeName,
        logo: storeLogo,
        slug: storeSlug,
        locationCity: storeLocationCity,
        latitude: storeLatitude,
        longitude: storeLongitude,
        contactInfo: productFromDb.seller.storeProfile?.contactInfo,
      },
      rating: averageRating,
      reviewCount: reviewCount,
      reviewsData: productFromDb.reviews.map((review) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        response: review.response,
        createdAt: review.createdAt.toISOString(),
        user: { name: review.User.name, image: review.User.image },
      })),
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("Error fetching product detail API (route.ts):", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal mengambil data produk dari server.";
    return NextResponse.json(
      {
        error: errorMessage,
        details: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 }
    );
  }
}
