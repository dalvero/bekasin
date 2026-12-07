// app/api/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { z } from "zod";

const orderItemSchema = z.object({
  productId: z.string().cuid(),
  quantity: z.number().int().min(1),
  price: z.number().int().min(0),
});

const createOrderSchema = z.object({
  customerName: z.string().min(3, "Nama lengkap diperlukan."),
  customerEmail: z.string().email("Email tidak valid."),
  shippingAddress: z.string().min(10, "Alamat pengiriman diperlukan."),
  phoneNumber: z
    .string()
    .min(7, "Nomor telepon diperlukan.")
    .optional()
    .nullable(),
  orderNotes: z.string().optional().nullable(),
  items: z.array(orderItemSchema).min(1, "Minimal ada 1 item dalam pesanan."),
  totalAmount: z.number().int().min(0),
  shippingCost: z.number().int().min(0).optional().default(0),
});

export async function POST(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized: Anda harus login." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    console.log("Received order payload:", body);

    const validation = createOrderSchema.safeParse(body);
    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      console.error("Create Order Validation Errors:", formattedErrors);
      return NextResponse.json(
        { error: "Data pesanan tidak valid.", details: formattedErrors },
        { status: 400 }
      );
    }

    const { items, totalAmount } = validation.data;
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        select: { stock: true, title: true, isPublished: true, isSold: true },
      });
      if (!product || !product.isPublished || product.isSold) {
        throw new Error(
          `Produk "${item.productId}" tidak tersedia atau sudah tidak dijual.`
        );
      }
      if (product.stock < item.quantity) {
        throw new Error(
          `Stok untuk produk "${product.title}" tidak mencukupi (tersisa ${product.stock}, diminta ${item.quantity}).`
        );
      }
    }

    const createdOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userEmail: session.user.email!,
          totalAmount: totalAmount,
          status: "pending",
          // TAMBAH DATA INI:
          customerName: validation.data.customerName,
          shippingAddress: validation.data.shippingAddress,
          phoneNumber: validation.data.phoneNumber,
          shippingCost: validation.data.shippingCost || 0,
          shippingMethod: body.shippingMethod || "regular",
          paymentMethod: body.paymentMethod || "transfer",
          orderNotes: validation.data.orderNotes,
          items: {
            create: items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        select: { id: true, status: true, totalAmount: true },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }
      return order;
    });

    return NextResponse.json(
      { message: "Pesanan berhasil dibuat!", order: createdOrder },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating order API:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Gagal membuat pesanan.";
    if (
      errorMessage.includes("Stok") ||
      errorMessage.includes("tidak tersedia")
    ) {
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
