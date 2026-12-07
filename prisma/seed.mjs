import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// Load .env manual tanpa dependency tambahan
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawVal = trimmed.slice(eqIndex + 1).trim();
    const val = rawVal.replace(/^['"]|['"]$/g, "");
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@bekasin.local")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "AdminBekasin123!";
  const adminName = process.env.ADMIN_NAME || "Admin Bekasin";

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      password: hashedPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
    create: {
      email: adminEmail,
      name: adminName,
      password: hashedPassword,
      role: "ADMIN",
      provider: "credentials",
      emailVerified: new Date(),
      image: "/img/profile/1.png",
    },
  });

  const defaultCategories = [
    { name: "Edukasi 3R", slug: "edukasi-3r" },
    { name: "Inovasi Pengolahan Sampah", slug: "inovasi-pengolahan-sampah" },
    { name: "Tips Barang Bekas", slug: "tips-barang-bekas" },
    { name: "Wawasan Lingkungan", slug: "wawasan-lingkungan" },
  ];

  for (const cat of defaultCategories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: cat,
    });
  }

  // Pastikan seluruh tabel di schema public mengaktifkan Row Level Security (menutup akses publik PostgREST Supabase)
  const publicTables = await prisma.$queryRaw`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  `;
  for (const { tablename } of publicTables) {
    const escaped = String(tablename).replace(/"/g, '""');
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "public"."${escaped}" ENABLE ROW LEVEL SECURITY;`
    );
  }

  console.log("=== Seed Database Bekasin Selesai ===");
  console.log(`Admin berhasil disiapkan: ${admin.email} (role: ${admin.role})`);
  console.log(`Kategori artikel awal: ${defaultCategories.length} kategori`);
  console.log(`RLS diaktifkan pada: ${publicTables.length} tabel public`);
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
