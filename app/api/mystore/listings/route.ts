// app/api/mystore/listings/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { z } from "zod";
import { Condition, Prisma } from "@prisma/client";

interface TransformedProductListItem {
  id: string;
  title: string;
  images: { id: string; url: string }[];
  price: number;
  stock: number;
  condition: Condition;
  isPublished: boolean;
  isSold: boolean;
  createdAt: string;
}

const createProductSchema = z.object({
  title: z
    .string()
    .min(5, { message: "Judul produk minimal 5 karakter." })
    .max(100, { message: "Judul produk maksimal 100 karakter." }),
  description: z
    .string()
    .min(20, { message: "Deskripsi produk minimal 20 karakter." })
    .max(5000, { message: "Deskripsi produk maksimal 5000 karakter." }),
  price: z
    .number()
    .int()
    .positive({ message: "Harga harus angka bulat positif." })
    .min(100, { message: "Harga minimal Rp 1 (100 sen)." }),
  condition: z.nativeEnum(Condition, {
    errorMap: () => ({ message: "Pilih kondisi produk yang valid." }),
  }),
  category: z.string().min(1, { message: "Kategori tidak boleh kosong." }),
  subcategory: z.string().max(50).optional().nullable(),
  images: z
    .array(
      z
        .string()
        .refine(
          (val) => val.startsWith("/media/") || /^https?:\/\/.+/.test(val),
          { message: "Setiap gambar harus berupa URL yang valid." }
        )
    )
    .min(1, { message: "Minimal unggah 1 gambar." })
    .max(8, { message: "Maksimal unggah 8 gambar." }),
  stock: z.number().int().min(1, { message: "Stok minimal 1." }),
  brand: z.string().max(50).optional().nullable(),
  locationCity: z.string().max(50).optional().nullable(),
  locationProvince: z.string().max(50).optional().nullable(),
  meetupAvailable: z.boolean().optional().default(false),
});

export async function GET(request: NextRequest) {
  const session = await getAuthSession();

  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json(
      { error: "Unauthorized: Seller access required." },
      { status: 401 }
    );
  }
  const sellerId = session.user.id;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "all";
  const search = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "10", 10);
  const skip = (page - 1) * limit;

  const whereCondition: Prisma.ProductWhereInput = {
    sellerId: sellerId,
  };

  switch (status) {
    case "published":
      whereCondition.isPublished = true;
      whereCondition.isSold = false;
      break;
    case "draft":
      whereCondition.isPublished = false;
      whereCondition.isSold = false;
      break;
    case "sold":
      whereCondition.isSold = true;
      break;
  }

  if (search) {
    whereCondition.title = {
      contains: search,
      mode: "insensitive",
    };
  }

  try {
    const [products, totalProducts] = await prisma.$transaction([
      prisma.product.findMany({
        where: whereCondition,
        select: {
          id: true,
          title: true,
          images: true,
          price: true,
          stock: true,
          condition: true,
          isPublished: true,
          isSold: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: skip,
        take: limit,
      }),
      prisma.product.count({ where: whereCondition }),
    ]);

    const transformedProducts: TransformedProductListItem[] = products.map(
      (product) => {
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
            const tempImages = JSON.parse(product.images);
            if (Array.isArray(tempImages)) {
              parsedImages = tempImages.filter(
                (img) => typeof img === "string"
              );
            }
          } catch (e) {
            console.error(
              `Gagal parse images JSON string untuk produk ${product.id}:`,
              e
            );
          }
        }

        return {
          id: product.id,
          title: product.title,
          images: parsedImages
            .slice(0, 1)
            .map((url, index) => ({ id: `${product.id}-thumb-${index}`, url })),
          price: product.price,
          stock: product.stock,
          condition: product.condition,
          isPublished: product.isPublished,
          isSold: product.isSold,
          createdAt: product.createdAt.toISOString(),
        };
      }
    );

    return NextResponse.json({
      data: transformedProducts,
      pagination: {
        page,
        limit,
        total: totalProducts,
        totalPages: Math.ceil(totalProducts / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching seller listings API (GET):", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar produk." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json(
      { error: "Unauthorized: Seller access required." },
      { status: 401 }
    );
  }
  const sellerId = session.user.id;

  try {
    const body = await request.json();

    const validation = createProductSchema.safeParse(body);
    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      console.error("Validation Errors:", formattedErrors);
      return NextResponse.json(
        { error: "Data produk tidak valid.", details: formattedErrors },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      price,
      condition,
      category,
      subcategory,
      images,
      stock,
      brand,
      locationCity,
      locationProvince,
      meetupAvailable,
    } = validation.data;

    const generateSlug = (str: string) =>
      str
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
    const potentialSlug = generateSlug(title);
    let counter = 1;
    let finalSlug = potentialSlug;
    while (
      await prisma.product.findUnique({
        where: { id: finalSlug },
      })
    ) {
      finalSlug = `${potentialSlug}-${counter}`;
      counter++;
      if (counter > 10) {
        finalSlug = `${potentialSlug}-${Date.now()}`;
        break;
      }
    }

    const newProduct = await prisma.product.create({
      data: {
        title,
        description,
        price,
        condition,
        category,
        subcategory: subcategory || null,
        images: images,
        stock,
        isPublished: false,
        isSold: false,
        sellerId: sellerId,
        brand: brand || null,
        locationCity: locationCity || null,
        locationProvince: locationProvince || null,
        meetupAvailable: meetupAvailable || false,
      },
      select: {
        id: true,
        title: true,
      },
    });

    console.log("Produk baru berhasil dibuat:", newProduct);
    return NextResponse.json(
      { message: "Produk berhasil ditambahkan!", product: newProduct },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating product API (POST):", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Data produk tidak valid.",
          details: error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        const target = (error.meta?.target as string[])?.join(", ");
        return NextResponse.json(
          { error: `Data sudah ada atau tidak unik untuk field: ${target}` },
          { status: 409 }
        );
      }
    }
    return NextResponse.json(
      { error: "Gagal menambahkan produk." },
      { status: 500 }
    );
  }
}
