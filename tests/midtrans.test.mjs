import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  extractBaseOrderId,
  mapMidtransStatusToOrderStatus,
  verifyMidtransSignature,
} from "../lib/midtrans.ts";

test("verifyMidtransSignature accepts valid SHA-512 signature and rejects tampered payload", () => {
  const serverKey = "SB-Mid-server-TESTKEY123";
  const orderId = "BKS-20261221-AB23";
  const statusCode = "200";
  const grossAmount = "135000.00";
  const validSig = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");

  assert.equal(
    verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey: validSig,
      serverKey,
    }),
    true
  );

  assert.equal(
    verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount: "1000.00",
      signatureKey: validSig,
      serverKey,
    }),
    false
  );
});

test("mapMidtransStatusToOrderStatus maps all Midtrans lifecycle states correctly", () => {
  assert.equal(mapMidtransStatusToOrderStatus("settlement"), "PROCESSING");
  assert.equal(mapMidtransStatusToOrderStatus("capture", "accept"), "PROCESSING");
  assert.equal(mapMidtransStatusToOrderStatus("capture", "challenge"), "PENDING");
  assert.equal(mapMidtransStatusToOrderStatus("pending"), "PENDING");
  assert.equal(mapMidtransStatusToOrderStatus("expire"), "CANCELLED");
  assert.equal(mapMidtransStatusToOrderStatus("cancel"), "CANCELLED");
  assert.equal(mapMidtransStatusToOrderStatus("deny"), "CANCELLED");
  assert.equal(mapMidtransStatusToOrderStatus("refund"), "REFUNDED");
});

test("extractBaseOrderId strips optional retry suffix", () => {
  assert.equal(extractBaseOrderId("BKS-20261221-AB23"), "BKS-20261221-AB23");
  assert.equal(
    extractBaseOrderId("BKS-20261221-AB23-R123456"),
    "BKS-20261221-AB23"
  );
});
