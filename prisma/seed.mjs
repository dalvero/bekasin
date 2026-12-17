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

  // Seed 3 akun USER (pembeli biasa)
  const userPassword = process.env.SEED_USER_PASSWORD || "UserBekasin123!";
  const hashedUserPassword = await bcrypt.hash(userPassword, 10);

  const seedUsers = [
    {
      email: "user.andi@bekasin.local",
      name: "Andi Saputra",
      phoneNumber: "081234561001",
      image: "/img/profile/1.png",
      addresses: [
        {
          id: "seed-addr-andi-rumah",
          label: "Rumah",
          recipientName: "Andi Saputra",
          phoneNumber: "081234561001",
          fullAddress: "Jl. Soekarno Hatta No. 45, Kel. Mojolangu, Kec. Lowokwaru",
          city: "Kota Malang",
          province: "Jawa Timur",
          postalCode: "65142",
          isPrimary: true,
        },
        {
          id: "seed-addr-andi-kantor",
          label: "Kantor",
          recipientName: "Andi Saputra",
          phoneNumber: "081234561001",
          fullAddress: "Jl. Ijen No. 18, Kel. Oro-Oro Dowo, Kec. Klojen",
          city: "Kota Malang",
          province: "Jawa Timur",
          postalCode: "65119",
          isPrimary: false,
        },
      ],
    },
    {
      email: "user.nadia@bekasin.local",
      name: "Nadia Putri",
      phoneNumber: "081234561002",
      image: "/img/profile/2.png",
      addresses: [
        {
          id: "seed-addr-nadia-kost",
          label: "Kost",
          recipientName: "Nadia Putri",
          phoneNumber: "081234561002",
          fullAddress: "Jl. Borobudur No. 12, Kel. Blimbing, Kec. Blimbing",
          city: "Kota Malang",
          province: "Jawa Timur",
          postalCode: "65125",
          isPrimary: true,
        },
      ],
    },
    {
      email: "user.fajar@bekasin.local",
      name: "Fajar Nugroho",
      phoneNumber: "081234561003",
      image: "/img/profile/3.png",
      addresses: [],
    },
  ];

  for (const u of seedUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        password: hashedUserPassword,
        role: "USER",
        phoneNumber: u.phoneNumber,
        image: u.image,
        emailVerified: new Date(),
      },
      create: {
        email: u.email,
        name: u.name,
        password: hashedUserPassword,
        role: "USER",
        provider: "credentials",
        phoneNumber: u.phoneNumber,
        image: u.image,
        emailVerified: new Date(),
      },
    });

    for (const addr of u.addresses) {
      await prisma.address.upsert({
        where: { id: addr.id },
        update: {
          label: addr.label,
          recipientName: addr.recipientName,
          phoneNumber: addr.phoneNumber,
          fullAddress: addr.fullAddress,
          city: addr.city,
          province: addr.province,
          postalCode: addr.postalCode,
          isPrimary: addr.isPrimary,
          userEmail: u.email,
        },
        create: {
          ...addr,
          userEmail: u.email,
        },
      });
    }
  }

  // Seed 3 akun PARTNER (mitra terverifikasi)
  const partnerPassword =
    process.env.SEED_PARTNER_PASSWORD || "PartnerBekasin123!";
  const hashedPartnerPassword = await bcrypt.hash(partnerPassword, 10);

  const seedPartners = [
    {
      email: "mitra.plastik@bekasin.local",
      name: "Arif Hidayat",
      phoneNumber: "081234562001",
      image: "/img/profile/4.png",
      partner: {
        businessName: "Lestari Daur Plastik",
        description:
          "Mitra pengolahan dan pencacahan sampah plastik HDPE/PET menjadi bahan baku produk ramah lingkungan.",
        location: "Klojen, Kota Malang",
        address: "Jl. Raya Langsep No. 22, Klojen, Kota Malang",
        latitude: -7.9778,
        longitude: 112.6204,
        expertise: ["Plastik HDPE", "Botol PET", "Pencacahan Plastik"],
      },
    },
    {
      email: "mitra.kayu@bekasin.local",
      name: "Dewi Anggraini",
      phoneNumber: "081234562002",
      image: "/img/profile/5.png",
      partner: {
        businessName: "Studio Upcycle Kayu Malang",
        description:
          "Bengkel kreatif yang mengolah kayu palet dan furnitur bekas menjadi perabot rumah tangga estetik.",
        location: "Lowokwaru, Kota Malang",
        address: "Jl. MT. Haryono No. 88, Lowokwaru, Kota Malang",
        latitude: -7.9496,
        longitude: 112.6122,
        expertise: ["Kayu Palet", "Furnitur Reklamasi", "Upcycle Kayu"],
      },
    },
    {
      email: "mitra.elektronik@bekasin.local",
      name: "Bagus Setiawan",
      phoneNumber: "081234562003",
      image: "/img/profile/6.png",
      partner: {
        businessName: "Servis & E-Waste Hijau",
        description:
          "Mitra perbaikan perangkat elektronik bekas dan pengelolaan limbah e-waste secara aman.",
        location: "Blimbing, Kota Malang",
        address: "Jl. Ahmad Yani No. 110, Blimbing, Kota Malang",
        latitude: -7.9395,
        longitude: 112.6428,
        expertise: ["Elektronik Bekas", "Rekondisi Gadget", "Daur Ulang E-Waste"],
      },
    },
  ];

  for (const p of seedPartners) {
    const partnerUser = await prisma.user.upsert({
      where: { email: p.email },
      update: {
        name: p.name,
        password: hashedPartnerPassword,
        role: "PARTNER",
        phoneNumber: p.phoneNumber,
        image: p.image,
        emailVerified: new Date(),
      },
      create: {
        email: p.email,
        name: p.name,
        password: hashedPartnerPassword,
        role: "PARTNER",
        provider: "credentials",
        phoneNumber: p.phoneNumber,
        image: p.image,
        emailVerified: new Date(),
      },
    });

    await prisma.partner.upsert({
      where: { userId: partnerUser.id },
      update: {
        businessName: p.partner.businessName,
        description: p.partner.description,
        location: p.partner.location,
        address: p.partner.address,
        latitude: p.partner.latitude,
        longitude: p.partner.longitude,
        phoneNumber: p.phoneNumber,
        email: p.email,
        image: p.image,
        expertise: p.partner.expertise,
        status: "APPROVED",
        reviewedAt: new Date(),
      },
      create: {
        userId: partnerUser.id,
        businessName: p.partner.businessName,
        description: p.partner.description,
        location: p.partner.location,
        address: p.partner.address,
        latitude: p.partner.latitude,
        longitude: p.partner.longitude,
        phoneNumber: p.phoneNumber,
        email: p.email,
        image: p.image,
        expertise: p.partner.expertise,
        status: "APPROVED",
        reviewedAt: new Date(),
      },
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
  console.log(`Akun USER disiapkan: ${seedUsers.length} (password: ${userPassword})`);
  console.log(`Akun PARTNER disiapkan: ${seedPartners.length} (password: ${partnerPassword})`);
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
