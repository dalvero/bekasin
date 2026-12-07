import dns from "node:dns";
import crypto from "node:crypto";

// Prioritaskan IPv4 agar fetch Node.js ke Cloudflare/Supabase tidak terkena ECONNRESET pada NAT64 ISP
dns.setDefaultResultOrder("ipv4first");

export const ALLOWED_UPLOAD_FOLDERS: Record<string, { adminOnly: boolean }> = {
  products: { adminOnly: false },
  stores: { adminOnly: false },
  avatars: { adminOnly: false },
  "partners/profiles": { adminOnly: false },
  "partners/works": { adminOnly: false },
  articles: { adminOnly: true },
  banners: { adminOnly: true },
  materials: { adminOnly: false },
  reviews: { adminOnly: false },
};

export type UploadFolder = keyof typeof ALLOWED_UPLOAD_FOLDERS;

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9._-]*\.(jpg|jpeg|png|webp|gif)$/i;

function getSupabaseStorageConfig() {
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, "");
  const secretKey = (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
  const bucket = (
    process.env.SUPABASE_STORAGE_BUCKET || "bekasin-media"
  ).trim();

  if (!supabaseUrl || !secretKey) {
    throw new Error(
      "Konfigurasi storage belum lengkap (SUPABASE_URL / SUPABASE_SECRET_KEY)."
    );
  }

  return { supabaseUrl, secretKey, bucket };
}

/**
 * Validasi magic bytes file gambar asli (anti spoofing ekstensi & blokir SVG/HTML XSS)
 */
export function detectImageSignature(
  bytes: Uint8Array
): { mime: string; ext: string } | null {
  if (bytes.byteLength < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // GIF87a / GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { mime: "image/gif", ext: "gif" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  return null;
}

export async function uploadToSupabaseBucket(
  folder: string,
  bytes: Uint8Array,
  mime: string,
  ext: string
): Promise<{ objectKey: string; publicUrl: string }> {
  if (!(folder in ALLOWED_UPLOAD_FOLDERS)) {
    throw new Error("Folder tujuan upload tidak diizinkan.");
  }

  const { supabaseUrl, secretKey, bucket } = getSupabaseStorageConfig();
  const generatedName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${ext}`;
  const objectKey = `${folder}/${generatedName}`;
  const encodedKey = objectKey.split("/").map(encodeURIComponent).join("/");

  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedKey}`,
    {
      method: "POST",
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": mime,
        "x-upsert": "false",
      },
      body: Buffer.from(bytes),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error("Supabase Storage upload error:", response.status, errText);
    throw new Error("Gagal menyimpan gambar ke media storage.");
  }

  return {
    objectKey,
    publicUrl: `/media/${objectKey}`,
  };
}

export function validateMediaSegments(
  segments: string[]
): { objectKey: string; contentType: string } | null {
  if (!Array.isArray(segments) || segments.length < 2 || segments.length > 3) {
    return null;
  }

  const filename = segments[segments.length - 1];
  const folder = segments.slice(0, -1).join("/");

  if (!(folder in ALLOWED_UPLOAD_FOLDERS)) {
    return null;
  }

  if (filename.includes("..") || !SAFE_FILENAME_REGEX.test(filename)) {
    return null;
  }

  const ext = filename.split(".").pop()?.toLowerCase() || "";
  const contentType = EXT_TO_MIME[ext];
  if (!contentType) {
    return null;
  }

  return {
    objectKey: `${folder}/${filename}`,
    contentType,
  };
}

export async function downloadFromSupabaseBucket(objectKey: string): Promise<{
  ok: boolean;
  status: number;
  body: ReadableStream<Uint8Array> | null;
}> {
  const { supabaseUrl, secretKey, bucket } = getSupabaseStorageConfig();
  const encodedKey = objectKey.split("/").map(encodeURIComponent).join("/");

  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedKey}`,
    {
      method: "GET",
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
      },
      cache: "force-cache",
    }
  );

  return {
    ok: response.ok,
    status: response.status,
    body: response.body,
  };
}
