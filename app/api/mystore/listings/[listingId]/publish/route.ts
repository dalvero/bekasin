// app/api/mystore/listings/[listingId]/publish/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

interface RequestBody {
  isPublished: boolean;
}

export async function PUT(
  request: NextRequest,
  context: { params: { listingId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json(
      { error: "Unauthorized: Seller access required." },
      { status: 401 }
    );
  }
  const sellerId = session.user.id;
  const listingId = context.params.listingId;

  if (!listingId) {
    return NextResponse.json(
      { error: "Product ID diperlukan." },
      { status: 400 }
    );
  }

  let requestBody: RequestBody;
  try {
    requestBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const { isPublished } = requestBody;

  if (typeof isPublished !== "boolean") {
    return NextResponse.json(
      { error: "Properti 'isPublished' harus boolean." },
      { status: 400 }
    );
  }

  try {
    const product = await prisma.product.findUnique({
      where: {
        id: listingId,
        sellerId: sellerId,
      },
      select: { id: true, isSold: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan atau Anda tidak berhak mengubahnya." },
        { status: 404 }
      );
    }

    if (product.isSold) {
      return NextResponse.json(
        {
          error:
            "Tidak dapat mengubah status publikasi produk yang sudah terjual.",
        },
        { status: 403 }
      );
    }

    const updatedProduct = await prisma.product.update({
      where: {
        id: listingId,
      },
      data: {
        isPublished: isPublished,
        publishedAt: isPublished ? new Date() : null,
      },
      select: {
        id: true,
        isPublished: true,
        publishedAt: true,
      },
    });

    return NextResponse.json({
      message: `Status publikasi produk berhasil diubah menjadi ${
        isPublished ? "dipublish" : "draft"
      }.`,
      product: updatedProduct,
    });
  } catch (error) {
    console.error(
      `Error updating publish status for product ${listingId}:`,
      error
    );
    return NextResponse.json(
      { error: "Gagal mengubah status publikasi produk." },
      { status: 500 }
    );
  }
}
