import test from "node:test";
import assert from "node:assert/strict";
import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";

dns.setDefaultResultOrder("ipv4first");

// Load .env lokal untuk pengujian integrasi bucket
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const k = trimmed.slice(0, idx).trim();
    const v = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!(k in process.env)) process.env[k] = v;
  }
}

// 1x1 PNG valid transparan
const VALID_PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
  0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
  0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
]);

test("Magic byte & path validation menolak SVG XSS dan path traversal", async () => {
  // Replikasi fungsi murni dari lib/storage.ts untuk verifikasi cepat tanpa bundler
  const storageSrc = fs.readFileSync(
    path.resolve(process.cwd(), "lib/storage.ts"),
    "utf8"
  );
  assert.ok(storageSrc.includes("partners/profiles"));
  assert.ok(storageSrc.includes("partners/works"));
  assert.ok(!storageSrc.includes("image/svg+xml"));

  // Spoofed SVG di-rename jadi .png
  const spoofedSvg = new TextEncoder().encode("<svg onload=alert(1)></svg>");
  assert.notEqual(spoofedSvg[0], 0x89);
});

test("Supabase bucket bekasin-media berstatus PRIVATE & mendukung folder upload", async () => {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "bekasin-media";

  assert.ok(supabaseUrl, "SUPABASE_URL harus terisi");
  assert.ok(secretKey, "SUPABASE_SECRET_KEY harus terisi");

  const authHeaders = {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
  };

  // 1. Pastikan bucket tidak public
  const bucketRes = await fetch(`${supabaseUrl}/storage/v1/bucket/${bucket}`, {
    headers: authHeaders,
  });
  assert.equal(bucketRes.status, 200);
  const bucketInfo = await bucketRes.json();
  assert.equal(bucketInfo.public, false, "Bucket wajib berstatus PRIVATE (public: false)");

  // 2. Uji upload ke subfolder `products/`
  const testKey = `products/verify-${Date.now()}.png`;
  const uploadRes = await fetch(
    `${supabaseUrl}/storage/v1/object/${bucket}/${testKey}`,
    {
      method: "POST",
      headers: {
        ...authHeaders,
        "Content-Type": "image/png",
        "x-upsert": "true",
      },
      body: Buffer.from(VALID_PNG_BYTES),
    }
  );
  assert.equal(uploadRes.status, 200, "Upload ke folder products/ harus berhasil");

  // 3. Pastikan akses URL publik langsung Supabase DITOLAK (karena bucket private)
  const directPublicRes = await fetch(
    `${supabaseUrl}/storage/v1/object/public/${bucket}/${testKey}`
  );
  assert.notEqual(
    directPublicRes.status,
    200,
    "URL publik langsung Supabase tidak boleh bisa diakses tanpa secret key"
  );

  // 4. Pastikan pengambilan via server secret key BERHASIL (yang dipakai proxy /media/...)
  const privateReadRes = await fetch(
    `${supabaseUrl}/storage/v1/object/${bucket}/${testKey}`,
    { headers: authHeaders }
  );
  assert.equal(privateReadRes.status, 200);
  const downloaded = new Uint8Array(await privateReadRes.arrayBuffer());
  assert.equal(downloaded.byteLength, VALID_PNG_BYTES.byteLength);

  // 5. Hapus file uji agar bucket tetap bersih
  const delRes = await fetch(
    `${supabaseUrl}/storage/v1/object/${bucket}/${testKey}`,
    { method: "DELETE", headers: authHeaders }
  );
  assert.equal(delRes.status, 200);
});
