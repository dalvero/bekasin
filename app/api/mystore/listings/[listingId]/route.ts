// app/api/mystore/listings/[listingId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { z } from "zod";
import { Condition, Prisma } from "@prisma/client";

const updateProductSchema = z.object({
  title: z
    .string()
    .min(5, { message: "Judul produk minimal 5 karakter." })
    .max(100)
    .optional(),
  description: z
    .string()
    .min(20, { message: "Deskripsi produk minimal 20 karakter." })
    .max(5000)
    .optional(),
  price: z
    .number()
    .int()
    .positive({ message: "Harga harus angka bulat positif." })
    .min(100)
    .optional(),
  condition: z.nativeEnum(Condition).optional(),
  category: z
    .string()
    .min(1, { message: "Kategori tidak boleh kosong." })
    .optional(),
  subcategory: z.string().max(50).nullable().optional(),
  images: z
    .array(z.string())
    .min(1, { message: "Minimal harus ada 1 gambar." })
    .max(8)
    .optional(),
  stock: z
    .number()
    .int()
    .min(0, { message: "Stok tidak boleh negatif." })
    .optional(),
  brand: z.string().max(50).nullable().optional(),
  locationCity: z.string().max(50).nullable().optional(),
  locationProvince: z.string().max(50).nullable().optional(),
  meetupAvailable: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { listingId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sellerId = session.user.id;
  const { listingId } = params;

  if (!listingId) {
    return NextResponse.json(
      { error: "Product ID diperlukan" },
      { status: 400 }
    );
  }

  try {
    const product = await prisma.product.findUnique({
      where: {
        id: listingId,
        sellerId: sellerId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        condition: true,
        category: true,
        subcategory: true,
        images: true,
        stock: true,
        brand: true,
        locationCity: true,
        locationProvince: true,
        meetupAvailable: true,
        isPublished: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan atau Anda tidak berhak mengeditnya." },
        { status: 404 }
      );
    }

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
          parsedImages = tempImages.filter((img) => typeof img === "string");
        }
      } catch (e) {
        console.error(
          `Gagal parse images JSON string untuk produk ${listingId}:`,
          e
        );
      }
    }

    const responseData = {
      ...product,
      price: product.price,
      images: parsedImages,
      subcategory: product.subcategory ?? "",
      brand: product.brand ?? "",
      locationCity: product.locationCity ?? "",
      locationProvince: product.locationProvince ?? "",
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error(`Error fetching product ${listingId} for edit:`, error);
    return NextResponse.json(
      { error: "Gagal mengambil data produk." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { listingId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sellerId = session.user.id;
  const { listingId } = params;

  if (!listingId) {
    return NextResponse.json(
      { error: "Product ID diperlukan" },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    console.log("Received PUT body:", body);

    const validation = updateProductSchema.safeParse(body);
    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      console.error("Update Validation Errors:", formattedErrors);

      return NextResponse.json(
        { error: "Data update tidak valid.", details: formattedErrors },
        { status: 400 }
      );
    }

    const { images, ...dataToUpdate } = validation.data;

    const existingProduct = await prisma.product.findUnique({
      where: { id: listingId, sellerId: sellerId },
    });
    if (!existingProduct) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan atau Anda tidak berhak mengeditnya." },
        { status: 404 }
      );
    }

    const updatedProduct = await prisma.product.update({
      where: { id: listingId },
      data: {
        ...dataToUpdate,
        images: images,
      },
      select: {
        id: true,
        title: true,
        updatedAt: true,
      },
    });

    console.log("Produk berhasil diupdate:", updatedProduct);
    return NextResponse.json({
      message: "Produk berhasil diperbarui!",
      product: updatedProduct,
    });
  } catch (error) {
    console.error(`Error updating product ${listingId}:`, error);
    return NextResponse.json(
      { error: "Gagal memperbarui produk." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { listingId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sellerId = session.user.id;
  const { listingId } = params;

  if (!listingId) {
    return NextResponse.json(
      { error: "Product ID diperlukan" },
      { status: 400 }
    );
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id: listingId, sellerId: sellerId },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json(
        {
          error: "Produk tidak ditemukan atau Anda tidak berhak menghapusnya.",
        },
        { status: 404 }
      );
    }

    await prisma.product.delete({ where: { id: listingId } });

    console.log(`Produk ${listingId} berhasil dihapus.`);
    return NextResponse.json({ message: "Produk berhasil dihapus." });
  } catch (error) {
    console.error(`Error deleting product ${listingId}:`, error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003" || error.code === "P2014") {
        return NextResponse.json(
          {
            error:
              "Tidak dapat menghapus produk karena terkait dengan data lain (misal: pesanan).",
          },
          { status: 409 }
        );
      }
    }
    return NextResponse.json(
      { error: "Gagal menghapus produk." },
      { status: 500 }
    );
  }
}
