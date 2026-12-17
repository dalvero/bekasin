export interface RequestedOrderItem {
  productId: string;
  quantity: number;
}

export interface ProductForOrder {
  id: string;
  title: string;
  price: number;
  stock: number;
  isPublished: boolean;
  isSold: boolean;
  sellerId: string;
}

export interface PricedOrderItem {
  productId: string;
  title: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  sellerId: string;
}

export interface ComputedOrderPricing {
  items: PricedOrderItem[];
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  sellerIds: string[];
}

export const SHIPPING_LABELS: Record<string, string> = {
  direct_delivery: "Antar Langsung",
  regular: "Reguler (2-3 hari)",
  express: "Express (1 hari)",
  same_day: "Same Day",
};

export const PAYMENT_LABELS: Record<string, string> = {
  cod: "Bayar di Tempat (COD)",
  bank_transfer: "Transfer Bank",
  ewallet: "E-Wallet",
};

export interface DeliveryEstimate {
  minDays: number;
  maxDays: number;
  label: string;
  estimatedRange: string;
}

function normalizeRegionToken(value?: string | null): string {
  if (!value) return "";
  return value
    .trim()
    .toLowerCase()
    .replace(/^(kota|kabupaten|kab\.?|provinsi|prov\.?)\s+/i, "")
    .trim();
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

/**
 * Hitung estimasi waktu pengiriman otomatis berdasarkan perbandingan wilayah penjual & pembeli.
 * // TODO(limit): Saat ini memakai aturan berbasis wilayah (dalam kota / satu provinsi / beda provinsi).
 * // Ganti dengan respons API ekspedisi (RajaOngkir/Biteship) saat integrasi kurir aktif.
 */
export function estimateDelivery(params: {
  sellerCity?: string | null;
  sellerProvince?: string | null;
  buyerAddress?: string | null;
  orderDate?: Date | string;
}): DeliveryEstimate {
  const buyerText = (params.buyerAddress || "").toLowerCase();
  const sellerCity = normalizeRegionToken(params.sellerCity);
  const sellerProvince = normalizeRegionToken(params.sellerProvince);

  let minDays = 2;
  let maxDays = 5;
  let label = "2-5 hari";

  if (sellerCity && buyerText.includes(sellerCity)) {
    minDays = 1;
    maxDays = 1;
    label = "1 hari";
  } else if (sellerProvince && buyerText.includes(sellerProvince)) {
    minDays = 1;
    maxDays = 2;
    label = "1-2 hari";
  }

  const baseDate = params.orderDate ? new Date(params.orderDate) : new Date();
  const minDate = new Date(baseDate.getTime() + minDays * 86_400_000);
  const maxDate = new Date(baseDate.getTime() + maxDays * 86_400_000);

  const estimatedRange =
    minDays === maxDays
      ? `Estimasi tiba ${formatShortDate(minDate)}`
      : `Estimasi tiba ${formatShortDate(minDate)}–${formatShortDate(maxDate)}`;

  return { minDays, maxDays, label, estimatedRange };
}

/**
 * Validasi ketersediaan & hitung harga pesanan sepenuhnya dari data produk DB
 * (mengabaikan harga/total dari client untuk mencegah price tampering).
 */
export function computeOrderPricing(
  requestedItems: RequestedOrderItem[],
  dbProducts: ProductForOrder[],
  shippingCost = 0
): ComputedOrderPricing {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new Error("Minimal ada 1 item dalam pesanan.");
  }

  // Gabungkan item dengan productId duplikat agar cek stok akurat
  const merged = new Map<string, number>();
  for (const item of requestedItems) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new Error("Jumlah item harus bilangan bulat minimal 1.");
    }
    merged.set(item.productId, (merged.get(item.productId) || 0) + item.quantity);
  }

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));
  const pricedItems: PricedOrderItem[] = [];
  const sellerSet = new Set<string>();
  let subtotal = 0;

  for (const [productId, quantity] of merged.entries()) {
    const product = productMap.get(productId);
    if (!product || !product.isPublished || product.isSold) {
      throw new Error(
        `Produk "${product?.title || productId}" tidak tersedia atau sudah tidak dijual.`
      );
    }
    if (product.stock < quantity) {
      throw new Error(
        `Stok untuk produk "${product.title}" tidak mencukupi (tersisa ${product.stock}, diminta ${quantity}).`
      );
    }

    const lineTotal = product.price * quantity;
    subtotal += lineTotal;
    sellerSet.add(product.sellerId);

    pricedItems.push({
      productId: product.id,
      title: product.title,
      quantity,
      unitPrice: product.price,
      lineTotal,
      sellerId: product.sellerId,
    });
  }

  const safeShippingCost = Math.max(0, Math.round(shippingCost));
  return {
    items: pricedItems,
    subtotal,
    shippingCost: safeShippingCost,
    totalAmount: subtotal + safeShippingCost,
    sellerIds: Array.from(sellerSet),
  };
}
