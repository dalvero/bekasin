// app/api/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { computeOrderPricing, generateReadableOrderId } from "@/lib/orders";
import { z } from "zod";

const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter."),
  shippingAddress: z.string().trim().min(10, "Alamat pengiriman diperlukan."),
  phoneNumber: z
    .string()
    .trim()
    .min(7, "Nomor telepon minimal 7 digit.")
    .optional()
    .nullable(),
  orderNotes: z.string().trim().max(500).optional().nullable(),
  items: z.array(orderItemSchema).min(1, "Minimal ada 1 item dalam pesanan."),
  shippingMethod: z
    .enum(["direct_delivery", "regular", "express", "same_day"])
    .optional()
    .default("direct_delivery"),
  paymentMethod: z
    .enum(["cod", "bank_transfer", "ewallet", "qris", "online", "transfer"])
    .optional()
    .default("cod"),
});

export async function POST(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json(
      { error: "Unauthorized: Anda harus login." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const validation = createOrderSchema.safeParse(body);

    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      return NextResponse.json(
        { error: "Data pesanan tidak valid.", details: formattedErrors },
        { status: 400 }
      );
    }

    const {
      customerName,
      shippingAddress,
      phoneNumber,
      orderNotes,
      items,
      shippingMethod,
      paymentMethod,
    } = validation.data;

    const productIds = Array.from(new Set(items.map((item) => item.productId)));

    // Hitung harga, validasi stok, dan kurangi stok secara atomik dalam satu transaksi
    const result = await prisma.$transaction(async (tx) => {
      const dbProducts = await tx.product.findMany({
        where: { id: { in: productIds } },
        select: {
          id: true,
          title: true,
          price: true,
          stock: true,
          isPublished: true,
          isSold: true,
          sellerId: true,
        },
      });

      // Ongkir dihitung di server (saat ini COD/pengiriman langsung gratis = 0)
      const pricing = computeOrderPricing(items, dbProducts, 0, session.user.id);

      if (pricing.sellerIds.length > 1) {
        throw new Error(
          "Hanya bisa membuat pesanan dari satu toko dalam satu transaksi."
        );
      }

      // Kurangi stok secara atomik dengan syarat stock >= quantity (anti race condition)
      for (const item of pricing.items) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            isPublished: true,
            isSold: false,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (updated.count !== 1) {
          throw new Error(
            `Stok untuk produk "${item.title}" tidak mencukupi atau baru saja terjual.`
          );
        }

        // Tandai terjual jika stok habis
        await tx.product.updateMany({
          where: { id: item.productId, stock: { lte: 0 } },
          data: { isSold: true, soldAt: new Date() },
        });
      }

      const order = await tx.order.create({
        data: {
          id: generateReadableOrderId(),
          userEmail: session.user.email!,
          totalAmount: pricing.totalAmount,
          status: OrderStatus.PENDING,
          customerName,
          shippingAddress,
          phoneNumber: phoneNumber || null,
          shippingCost: pricing.shippingCost,
          shippingMethod,
          paymentMethod,
          orderNotes: orderNotes || null,
          items: {
            create: pricing.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.unitPrice,
            })),
          },
        },
        select: { id: true, status: true, totalAmount: true, shippingCost: true },
      });

      return order;
    });

    return NextResponse.json(
      {
        message: "Pesanan berhasil dibuat!",
        order: result,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating order API:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Gagal membuat pesanan.";
    if (
      errorMessage.includes("Stok") ||
      errorMessage.includes("tidak tersedia") ||
      errorMessage.includes("satu toko") ||
      errorMessage.includes("toko Anda sendiri") ||
      errorMessage.includes("Minimal") ||
      errorMessage.includes("Jumlah item")
    ) {
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat pesanan." },
      { status: 500 }
    );
  }
}
