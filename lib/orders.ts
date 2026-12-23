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
  bank_transfer: "Transfer Bank / Virtual Account",
  ewallet: "E-Wallet (DANA / ShopeePay / GoPay)",
  qris: "QRIS",
  online: "Pembayaran Online (Midtrans)",
  transfer: "Transfer Bank",
};

/**
 * Durasi batas waktu pembayaran (menit) berdasarkan metode bayar.
 * QRIS/E-Wallet mengikuti standar cepat 15 menit; Transfer Bank/VA 24 jam.
 */
export function getPaymentExpiryMinutes(paymentMethod?: string | null): number {
  const method = (paymentMethod || "cod").toLowerCase();
  if (method === "cod") return 0;
  if (method === "qris" || method === "ewallet") return 15;
  return 24 * 60;
}

export function getPaymentDeadline(
  createdAt: Date | string,
  paymentMethod?: string | null
): Date | null {
  const minutes = getPaymentExpiryMinutes(paymentMethod);
  if (minutes <= 0) return null;
  const base = createdAt instanceof Date ? createdAt : new Date(createdAt);
  return new Date(base.getTime() + minutes * 60_000);
}

export function isOrderPaymentExpired(
  createdAt: Date | string,
  paymentMethod?: string | null,
  now: Date = new Date()
): boolean {
  const deadline = getPaymentDeadline(createdAt, paymentMethod);
  if (!deadline) return false;
  return now.getTime() >= deadline.getTime();
}

export interface DerivedPaymentStatus {
  code: "PAID" | "UNPAID" | "PENDING" | "REFUNDED" | "CANCELLED";
  label: string;
}

/**
 * Pisahkan status pembayaran secara tegas dari status pemenuhan pesanan.
 * // TODO(limit): Saat Payment Gateway (Midtrans Snap) aktif, baca kolom paymentStatus
 * // resmi dari tabel Order / Payment daripada menurunkannya dari status order.
 */
export function derivePaymentStatus(
  orderStatus: string,
  paymentMethod?: string | null
): DerivedPaymentStatus {
  const status = orderStatus.toUpperCase();
  const isCod = (paymentMethod || "cod").toLowerCase() === "cod";

  if (status === "CANCELLED") {
    return { code: "CANCELLED", label: "Dibatalkan" };
  }
  if (status === "REFUNDED") {
    return { code: "REFUNDED", label: "Dikembalikan" };
  }
  if (status === "DELIVERED" || status === "COMPLETED") {
    return {
      code: "PAID",
      label: isCod ? "Lunas (COD)" : "Lunas",
    };
  }
  if (isCod) {
    return { code: "UNPAID", label: "Bayar di Tempat (COD)" };
  }
  if (status === "PAID" || status === "PROCESSING" || status === "SHIPPED") {
    return { code: "PAID", label: "Sudah Dibayar" };
  }
  return { code: "PENDING", label: "Menunggu Pembayaran" };
}

const ORDER_ID_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Buat Order ID yang unik dan mudah dibaca manusia: BKS-YYYYMMDD-XXXX
 * (menggunakan zona waktu Asia/Jakarta & crypto.getRandomValues tanpa karakter ambigu 0/O/1/I).
 */
export function generateReadableOrderId(now: Date = new Date()): string {
  const datePart = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .replace(/-/g, "");

  const randomBytes = new Uint8Array(4);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < 4; i++) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += ORDER_ID_CHARS[randomBytes[i] % ORDER_ID_CHARS.length];
  }
  return `BKS-${datePart}-${suffix}`;
}

/**
 * Ambil URL gambar pertama dari field Product.images (array atau JSON string).
 */
export function extractFirstImage(images: unknown): string | null {
  if (Array.isArray(images)) {
    const first = images.find((img) => typeof img === "string");
    return (first as string) || null;
  }
  if (typeof images === "string") {
    try {
      const parsed = JSON.parse(images);
      if (Array.isArray(parsed)) {
        const first = parsed.find((img) => typeof img === "string");
        return (first as string) || null;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Tampilkan Order ID dengan rapi: tampilkan penuh jika sudah berformat BKS-...,
 * atau potong 8 karakter untuk pesanan lama berformat CUID.
 */
export function formatOrderId(orderId: string): string {
  if (!orderId) return "-";
  if (orderId.startsWith("BKS-")) return orderId;
  return `#${orderId.substring(0, 8).toUpperCase()}`;
}

export const ALLOWED_SELLER_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  REFUNDED: [],
};

export function canSellerTransitionStatus(
  currentStatus: string,
  nextStatus: string
): boolean {
  const allowed = ALLOWED_SELLER_TRANSITIONS[currentStatus.toUpperCase()] || [];
  return allowed.includes(nextStatus.toUpperCase());
}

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
  shippingCost = 0,
  buyerUserId?: string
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
    if (buyerUserId && product.sellerId === buyerUserId) {
      throw new Error(
        `Anda tidak dapat membeli produk "${product.title}" milik toko Anda sendiri.`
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
