import prisma from "@/lib/prisma";

interface OrderItemStockRef {
  productId: string;
  quantity: number;
}

/**
 * Batalkan pesanan secara atomik dengan guard status lama dan kembalikan stok produk.
 * Mencegah double-restore stok bila dua request pembatalan/expired datang bersamaan.
 */
export async function cancelOrderAndRestoreStock(
  orderId: string,
  expectedStatus: string,
  items: OrderItemStockRef[]
): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: { id: orderId, status: expectedStatus },
      data: { status: "CANCELLED" },
    });
    if (updated.count !== 1) return false;

    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { increment: item.quantity },
          isSold: false,
          soldAt: null,
        },
      });
    }
    return true;
  });
}
