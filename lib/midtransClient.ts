interface SnapCallbacks {
  onSuccess?: (result: unknown) => void;
  onPending?: (result: unknown) => void;
  onError?: (result: unknown) => void;
  onClose?: () => void;
}

declare global {
  interface Window {
    snap?: {
      pay: (token: string, callbacks?: SnapCallbacks) => void;
    };
  }
}

let snapScriptPromise: Promise<void> | null = null;

/**
 * Muat script Midtrans Snap.js secara lazy hanya di halaman pembayaran (/checkout & detail order).
 */
export function loadMidtransSnapScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.snap) return Promise.resolve();
  if (snapScriptPromise) return snapScriptPromise;

  const clientKey = (process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "").trim();
  if (!clientKey) {
    return Promise.reject(
      new Error("NEXT_PUBLIC_MIDTRANS_CLIENT_KEY belum dikonfigurasi.")
    );
  }

  const isProduction = !clientKey.startsWith("SB-");
  const scriptSrc = isProduction
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

  snapScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${scriptSrc}"]`
    );
    if (existing) {
      if (window.snap) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Gagal memuat Midtrans Snap.")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = scriptSrc;
    script.setAttribute("data-client-key", clientKey);
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      snapScriptPromise = null;
      reject(new Error("Gagal memuat Midtrans Snap."));
    };
    document.head.appendChild(script);
  });

  return snapScriptPromise;
}

export async function openMidtransSnap(
  token: string,
  callbacks: SnapCallbacks
): Promise<void> {
  await loadMidtransSnapScript();
  if (!window.snap) {
    throw new Error("Popup pembayaran Midtrans tidak tersedia.");
  }
  window.snap.pay(token, callbacks);
}
