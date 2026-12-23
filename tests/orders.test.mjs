import test from "node:test";
import assert from "node:assert/strict";
import {
  canSellerTransitionStatus,
  computeOrderPricing,
  derivePaymentStatus,
  estimateDelivery,
  formatOrderId,
  generateReadableOrderId,
  getPaymentExpiryMinutes,
  isOrderPaymentExpired,
} from "../lib/orders.ts";

const sampleProducts = [
  {
    id: "prod-1",
    title: "Komposter 20L",
    price: 135000,
    stock: 5,
    isPublished: true,
    isSold: false,
    sellerId: "seller-a",
  },
  {
    id: "prod-2",
    title: "Pot Daur Ulang",
    price: 45000,
    stock: 2,
    isPublished: true,
    isSold: false,
    sellerId: "seller-a",
  },
  {
    id: "prod-other-store",
    title: "Tas Perca",
    price: 80000,
    stock: 3,
    isPublished: true,
    isSold: false,
    sellerId: "seller-b",
  },
  {
    id: "prod-sold",
    title: "Barang Terjual",
    price: 50000,
    stock: 1,
    isPublished: true,
    isSold: true,
    sellerId: "seller-a",
  },
];

test("computeOrderPricing computes totals from DB price and merges duplicate productIds", () => {
  const result = computeOrderPricing(
    [
      { productId: "prod-1", quantity: 2 },
      { productId: "prod-1", quantity: 1 },
      { productId: "prod-2", quantity: 2 },
    ],
    sampleProducts,
    0
  );

  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].quantity, 3);
  assert.equal(result.items[0].unitPrice, 135000);
  assert.equal(result.subtotal, 3 * 135000 + 2 * 45000);
  assert.equal(result.totalAmount, 495000);
  assert.deepEqual(result.sellerIds, ["seller-a"]);
});

test("computeOrderPricing rejects insufficient stock after merging duplicates", () => {
  assert.throws(
    () =>
      computeOrderPricing(
        [
          { productId: "prod-2", quantity: 2 },
          { productId: "prod-2", quantity: 1 },
        ],
        sampleProducts
      ),
    /Stok untuk produk "Pot Daur Ulang" tidak mencukupi/
  );
});

test("computeOrderPricing rejects sold or unavailable products", () => {
  assert.throws(
    () =>
      computeOrderPricing(
        [{ productId: "prod-sold", quantity: 1 }],
        sampleProducts
      ),
    /tidak tersedia atau sudah tidak dijual/
  );
});

test("computeOrderPricing reports multiple sellerIds for cross-store checkout", () => {
  const result = computeOrderPricing(
    [
      { productId: "prod-1", quantity: 1 },
      { productId: "prod-other-store", quantity: 1 },
    ],
    sampleProducts
  );
  assert.equal(result.sellerIds.length, 2);
});

test("estimateDelivery returns 1 day for same city, 1-2 days for same province, 2-5 days otherwise", () => {
  const orderDate = new Date("2026-12-17T08:00:00Z");

  const sameCity = estimateDelivery({
    sellerCity: "Kota Malang",
    sellerProvince: "Jawa Timur",
    buyerAddress: "Jl. Ijen No. 18, Kota Malang, Jawa Timur, 65119",
    orderDate,
  });
  assert.equal(sameCity.minDays, 1);
  assert.equal(sameCity.maxDays, 1);
  assert.equal(sameCity.label, "1 hari");

  const sameProvince = estimateDelivery({
    sellerCity: "Kota Malang",
    sellerProvince: "Jawa Timur",
    buyerAddress: "Jl. Tunjungan No. 10, Kota Surabaya, Jawa Timur, 60275",
    orderDate,
  });
  assert.equal(sameProvince.minDays, 1);
  assert.equal(sameProvince.maxDays, 2);
  assert.equal(sameProvince.label, "1-2 hari");

  const diffProvince = estimateDelivery({
    sellerCity: "Kota Malang",
    sellerProvince: "Jawa Timur",
    buyerAddress: "Jl. Sudirman No. 1, Jakarta Pusat, DKI Jakarta, 10220",
    orderDate,
  });
  assert.equal(diffProvince.minDays, 2);
  assert.equal(diffProvince.maxDays, 5);
  assert.equal(diffProvince.label, "2-5 hari");
});

test("derivePaymentStatus distinguishes COD vs non-COD across order lifecycle", () => {
  assert.equal(derivePaymentStatus("PENDING", "cod").code, "UNPAID");
  assert.equal(derivePaymentStatus("SHIPPED", "cod").code, "UNPAID");
  assert.equal(derivePaymentStatus("DELIVERED", "cod").code, "PAID");
  assert.equal(derivePaymentStatus("COMPLETED", "cod").code, "PAID");
  assert.equal(derivePaymentStatus("CANCELLED", "cod").code, "CANCELLED");

  assert.equal(derivePaymentStatus("PENDING", "bank_transfer").code, "PENDING");
  assert.equal(derivePaymentStatus("PROCESSING", "bank_transfer").code, "PAID");
});

test("canSellerTransitionStatus enforces sequential seller fulfillment transitions", () => {
  assert.equal(canSellerTransitionStatus("PENDING", "PROCESSING"), true);
  assert.equal(canSellerTransitionStatus("PENDING", "CANCELLED"), true);
  assert.equal(canSellerTransitionStatus("PENDING", "COMPLETED"), false);
  assert.equal(canSellerTransitionStatus("PROCESSING", "SHIPPED"), true);
  assert.equal(canSellerTransitionStatus("SHIPPED", "DELIVERED"), true);
  assert.equal(canSellerTransitionStatus("DELIVERED", "COMPLETED"), true);
  assert.equal(canSellerTransitionStatus("COMPLETED", "CANCELLED"), false);
  assert.equal(canSellerTransitionStatus("CANCELLED", "PROCESSING"), false);
});

test("computeOrderPricing rejects self-purchase when buyerUserId matches sellerId", () => {
  assert.throws(
    () =>
      computeOrderPricing(
        [{ productId: "prod-1", quantity: 1 }],
        sampleProducts,
        0,
        "seller-a"
      ),
    /milik toko Anda sendiri/
  );
});

test("generateReadableOrderId and formatOrderId produce readable BKS-YYYYMMDD-XXXX IDs in Asia/Jakarta", () => {
  // 2026-12-17 17:30 UTC == 2026-12-18 00:30 WIB
  const id = generateReadableOrderId(new Date("2026-12-17T17:30:00Z"));
  assert.match(id, /^BKS-20261218-[A-Z2-9]{4}$/);
  assert.equal(formatOrderId(id), id);
  assert.equal(formatOrderId("cm1234567890abcdef"), "#CM123456");
});

test("payment expiry uses 15m for QRIS/E-Wallet and 24h for bank transfer", () => {
  const createdAt = new Date("2026-12-21T07:00:00Z");
  assert.equal(getPaymentExpiryMinutes("qris"), 15);
  assert.equal(getPaymentExpiryMinutes("ewallet"), 15);
  assert.equal(getPaymentExpiryMinutes("bank_transfer"), 1440);
  assert.equal(getPaymentExpiryMinutes("cod"), 0);

  assert.equal(
    isOrderPaymentExpired(createdAt, "qris", new Date("2026-12-21T07:10:00Z")),
    false
  );
  assert.equal(
    isOrderPaymentExpired(createdAt, "qris", new Date("2026-12-21T07:16:00Z")),
    true
  );
  assert.equal(
    isOrderPaymentExpired(createdAt, "bank_transfer", new Date("2026-12-21T08:00:00Z")),
    false
  );
  assert.equal(
    isOrderPaymentExpired(createdAt, "cod", new Date("2026-12-25T07:00:00Z")),
    false
  );
});
