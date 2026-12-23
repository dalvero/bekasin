import crypto from "node:crypto";

export const PAYMENT_METHOD_ENABLED_MAP: Record<string, string[]> = {
  bank_transfer: [
    "bca_va",
    "bri_va",
    "bni_va",
    "echannel",
    "permata_va",
    "cimb_va",
    "bsi_va",
    "seabank_va",
  ],
  ewallet: ["dana", "shopeepay", "gopay"],
  qris: ["other_qris"],
  online: [
    "bca_va",
    "bri_va",
    "bni_va",
    "echannel",
    "permata_va",
    "seabank_va",
    "dana",
    "shopeepay",
    "gopay",
    "other_qris",
  ],
};

export interface MidtransConfig {
  serverKey: string;
  isProduction: boolean;
  snapBaseUrl: string;
  apiBaseUrl: string;
}

export function getMidtransConfig(): MidtransConfig {
  const serverKey = (process.env.MIDTRANS_SERVER_KEY || "").trim();
  if (!serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY belum dikonfigurasi di .env.");
  }
  const isProduction = !serverKey.startsWith("SB-");
  return {
    serverKey,
    isProduction,
    snapBaseUrl: isProduction
      ? "https://app.midtrans.com"
      : "https://app.sandbox.midtrans.com",
    apiBaseUrl: isProduction
      ? "https://api.midtrans.com"
      : "https://api.sandbox.midtrans.com",
  };
}

/**
 * Ambil base Order ID (BKS-YYYYMMDD-XXXX) jika order_id Midtrans memakai suffix retry (-R...).
 */
export function extractBaseOrderId(midtransOrderId: string): string {
  const raw = String(midtransOrderId || "").trim();
  const idx = raw.indexOf("-R");
  return idx > 0 ? raw.slice(0, idx) : raw;
}

/**
 * Verifikasi SHA-512 signature_key dari webhook Midtrans secara timing-safe.
 * Rumus resmi Midtrans: SHA512(order_id + status_code + gross_amount + ServerKey)
 */
export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
  serverKey: string;
}): boolean {
  if (
    !params.orderId ||
    !params.statusCode ||
    !params.grossAmount ||
    !params.signatureKey ||
    !params.serverKey
  ) {
    return false;
  }

  const expected = crypto
    .createHash("sha512")
    .update(
      `${params.orderId}${params.statusCode}${params.grossAmount}${params.serverKey}`
    )
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(params.signatureKey.trim().toLowerCase(), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Petakan status transaksi Midtrans ke status Order Bekasin.
 */
export function mapMidtransStatusToOrderStatus(
  transactionStatus: string,
  fraudStatus?: string | null
): "PENDING" | "PROCESSING" | "CANCELLED" | "REFUNDED" {
  const txStatus = String(transactionStatus || "").toLowerCase();
  const fraud = String(fraudStatus || "").toLowerCase();

  if (txStatus === "settlement") return "PROCESSING";
  if (txStatus === "capture") {
    return fraud === "challenge" ? "PENDING" : "PROCESSING";
  }
  if (txStatus === "cancel" || txStatus === "deny" || txStatus === "expire") {
    return "CANCELLED";
  }
  if (txStatus === "refund" || txStatus === "partial_refund") {
    return "REFUNDED";
  }
  return "PENDING";
}

function getAuthHeader(serverKey: string): string {
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

export async function createSnapTransaction(params: {
  midtransOrderId: string;
  grossAmount: number;
  paymentMethod: string;
  expiryMinutes?: number;
  customer: {
    firstName: string;
    email: string;
    phone?: string | null;
    address?: string | null;
  };
  items: { id: string; name: string; price: number; quantity: number }[];
}): Promise<{ token: string; redirectUrl: string }> {
  const config = getMidtransConfig();
  const enabledPayments = PAYMENT_METHOD_ENABLED_MAP[params.paymentMethod];

  const payload: Record<string, unknown> = {
    transaction_details: {
      order_id: params.midtransOrderId,
      gross_amount: Math.round(params.grossAmount),
    },
    item_details: params.items.map((item) => ({
      id: item.id.slice(0, 50),
      name: item.name.slice(0, 50),
      price: Math.round(item.price),
      quantity: item.quantity,
    })),
    customer_details: {
      first_name: params.customer.firstName.slice(0, 50),
      email: params.customer.email,
      ...(params.customer.phone ? { phone: params.customer.phone } : {}),
      ...(params.customer.address
        ? {
            shipping_address: {
              first_name: params.customer.firstName.slice(0, 50),
              address: params.customer.address.slice(0, 200),
            },
          }
        : {}),
    },
  };

  if (params.expiryMinutes && params.expiryMinutes > 0) {
    payload.expiry = {
      unit: "minutes",
      duration: Math.max(1, Math.floor(params.expiryMinutes)),
    };
  }

  if (enabledPayments && enabledPayments.length > 0) {
    payload.enabled_payments = enabledPayments;
  }

  const res = await fetch(`${config.snapBaseUrl}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: getAuthHeader(config.serverKey),
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  };

  if (!res.ok || !data.token) {
    const msg =
      data.error_messages?.join(", ") ||
      `Gagal membuat transaksi Midtrans (HTTP ${res.status}).`;
    throw new Error(msg);
  }

  return {
    token: data.token,
    redirectUrl: data.redirect_url || "",
  };
}

export async function fetchMidtransTransactionStatus(
  midtransOrderId: string
): Promise<{
  transaction_status?: string;
  fraud_status?: string;
  payment_type?: string;
  status_code?: string;
} | null> {
  const config = getMidtransConfig();
  const res = await fetch(
    `${config.apiBaseUrl}/v2/${encodeURIComponent(midtransOrderId)}/status`,
    {
      headers: {
        Accept: "application/json",
        Authorization: getAuthHeader(config.serverKey),
      },
      cache: "no-store",
    }
  );
  if (res.status === 404) return null;
  if (res.status === 401 || res.status === 403) {
    throw new Error(
      `Akses cek status ditolak Midtrans (HTTP ${res.status}). Aktifkan izin Core API: Read pada Server Key di Dashboard Midtrans (Settings -> Access Keys -> General Credentials).`
    );
  }
  if (!res.ok) return null;
  return res.json();
}

export async function cancelMidtransTransaction(
  midtransOrderId: string
): Promise<boolean> {
  try {
    const config = getMidtransConfig();
    const res = await fetch(
      `${config.apiBaseUrl}/v2/${encodeURIComponent(midtransOrderId)}/cancel`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: getAuthHeader(config.serverKey),
        },
        cache: "no-store",
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}
