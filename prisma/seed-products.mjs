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

const SELLERS = [
  {
    email: "toko.elektronik@bekasin.local",
    name: "Dina Wulandari",
    phoneNumber: "081234560001",
    bio: "Menjual gadget dan perangkat elektronik preloved terawat area Malang.",
    image: "/img/profile/2.png",
    store: {
      storeName: "Dina Preloved Tech",
      slug: "dina-preloved-tech",
      description:
        "Gadget, kamera, dan aksesori elektronik bekas berkualitas yang sudah lolos cek fungsi.",
      location: "Klojen, Kota Malang",
      latitude: -7.9778,
      longitude: 112.6341,
    },
  },
  {
    email: "toko.kayu@bekasin.local",
    name: "Raka Pratama",
    phoneNumber: "081234560002",
    bio: "Pengrajin furnitur kayu bekas palet dan kayu jati daur ulang.",
    image: "/img/profile/3.png",
    store: {
      storeName: "Bengkel Kayu Lestari",
      slug: "bengkel-kayu-lestari",
      description:
        "Furnitur dan rak minimalis berbahan kayu reklamasi berkualitas tinggi.",
      location: "Lowokwaru, Kota Malang",
      latitude: -7.9522,
      longitude: 112.6145,
    },
  },
  {
    email: "toko.kerajinan@bekasin.local",
    name: "Budi Santoso",
    phoneNumber: "081234560003",
    bio: "Kolektor dan pembuat dekorasi rumah dari bahan daur ulang & barang vintage.",
    image: "/img/profile/4.png",
    store: {
      storeName: "Kreasi Daur Malang",
      slug: "kreasi-daur-malang",
      description:
        "Dekorasi, pot, lampu, dan kerajinan tangan ramah lingkungan.",
      location: "Blimbing, Kota Malang",
      latitude: -7.9439,
      longitude: 112.6462,
    },
  },
  {
    email: "toko.kain@bekasin.local",
    name: "Siti Rahmawati",
    phoneNumber: "081234560004",
    bio: "Kurasi tas, jaket, dan produk kain upcycle pilihan.",
    image: "/img/profile/5.png",
    store: {
      storeName: "Kain & Preloved Estetik",
      slug: "kain-preloved-estetik",
      description:
        "Produk tekstil, tas kanvas upcycle, dan fashion preloved siap pakai.",
      location: "Sukun, Kota Malang",
      latitude: -7.9965,
      longitude: 112.6194,
    },
  },
  {
    email: "toko.logam@bekasin.local",
    name: "Hendra Wijaya",
    phoneNumber: "081234560005",
    bio: "Jual beli peralatan bengkel, sepeda, dan perlengkapan rumah berbahan logam.",
    image: "/img/profile/6.png",
    store: {
      storeName: "Workshop Logam & Rumah",
      slug: "workshop-logam-rumah",
      description:
        "Peralatan rumah tangga, sepeda bekas terawat, dan barang logam siap pakai.",
      location: "Kedungkandang, Kota Malang",
      latitude: -7.9892,
      longitude: 112.6584,
    },
  },
];

const PRODUCTS = [
  // Seller 0: Dina Preloved Tech
  {
    id: "seed-prod-01",
    sellerIndex: 0,
    title: "Kamera Mirrorless Fujifilm X-A5 + Lensa Kit 15-45mm",
    description:
      "Kamera mirrorless Fujifilm X-A5 kondisi mulus 95%. Lensa bersih tanpa jamur, layar sentuh normal, shutter count rendah. Lengkap dengan baterai original, charger, dan strap kulit.",
    price: 4650000,
    condition: "LIKE_NEW",
    category: "Elektronik",
    subcategory: "Kamera",
    images: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 1,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Fujifilm",
    yearOfPurchase: 2023,
    usageDuration: "1 tahun jarang dipakai",
    reasonForSelling: "Upgrade ke seri X-T30",
    defects: "Lecet halus di bagian bawah bodi, tidak mengganggu fungsi",
  },
  {
    id: "seed-prod-02",
    sellerIndex: 0,
    title: "Keyboard Mekanikal Keychron K2 V2 Hot-Swappable",
    description:
      "Keyboard mekanikal wireless Bluetooth 5.1 ukuran 75% dengan Gateron Brown switch. Nyaman untuk mengetik dan coding. Kompatibel Windows dan macOS, kabel USB-C original masih ada.",
    price: 890000,
    condition: "VERY_GOOD",
    category: "Elektronik",
    subcategory: "Aksesori Komputer",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 1,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Keychron",
    yearOfPurchase: 2024,
    usageDuration: "8 bulan",
    reasonForSelling: "Pindah ke layout split keyboard",
    defects: "Tidak ada cacat fungsi, keycaps sedikit mengkilap pemakaian normal",
  },
  {
    id: "seed-prod-03",
    sellerIndex: 0,
    title: "Headphone Bluetooth Sony WH-CH720N Noise Cancelling",
    description:
      "Headphone over-ear ringan dengan Active Noise Cancelling. Baterai awet hingga 35 jam, earpad masih empuk dan bersih. Cocok untuk kerja remote atau belajar.",
    price: 1150000,
    condition: "LIKE_NEW",
    category: "Elektronik",
    subcategory: "Audio",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 1,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Sony",
    yearOfPurchase: 2024,
    usageDuration: "5 bulan",
    reasonForSelling: "Lebih sering pakai earphone TWS",
    defects: "Tanpa dus asli, unit dan kabel charger lengkap",
  },

  // Seller 1: Bengkel Kayu Lestari
  {
    id: "seed-prod-04",
    sellerIndex: 1,
    title: "Meja Kerja Minimalis Kayu Jati Belanda Reklamasi 120x60cm",
    description:
      "Meja belajar/kerja kokoh dibuat dari kayu palet jati belanda pilihan yang sudah diamplas halus dan difinishing vernis natural water-based. Rangka kaki besi hollow anti goyang.",
    price: 680000,
    condition: "NEW_SEALED",
    category: "Kayu",
    subcategory: "Furnitur",
    images: [
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 3,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Bengkel Kayu Lestari",
    yearOfPurchase: 2025,
    usageDuration: "Baru (bahan kayu reklamasi)",
    reasonForSelling: "Produksi workshop daur ulang",
    defects: "Motif serat kayu alami berbeda tipis tiap unit",
  },
  {
    id: "seed-prod-05",
    sellerIndex: 1,
    title: "Rak Buku Dinding 3 Susun Kayu Pinus Bekas Palet",
    description:
      "Rak buku gantung serbaguna ukuran 80x20cm per ambalan. Sudah termasuk bracket besi dan sekrup fischer untuk pemasangan di tembok.",
    price: 215000,
    condition: "LIKE_NEW",
    category: "Kayu",
    subcategory: "Rak & Penyimpanan",
    images: [
      "https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 5,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Bengkel Kayu Lestari",
    yearOfPurchase: 2025,
    usageDuration: "Baru diolah",
    reasonForSelling: "Produk kerajinan kayu daur ulang",
    defects: "Tidak ada",
  },
  {
    id: "seed-prod-06",
    sellerIndex: 1,
    title: "Kursi Stool Cafe Kayu Mahoni Preloved (Set 2 Unit)",
    description:
      "Sepasang kursi stool tinggi 65cm bekas coffee shop. Kayu mahoni solid sangat kuat, sudah dipoles ulang sehingga tampil seperti baru.",
    price: 390000,
    condition: "VERY_GOOD",
    category: "Kayu",
    subcategory: "Kursi",
    images: [
      "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 2,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Lokal",
    yearOfPurchase: 2023,
    usageDuration: "1,5 tahun",
    reasonForSelling: "Renovasi konsep interior kafe",
    defects: "Goresan pemakaian minor di bagian pijakan kaki",
  },

  // Seller 2: Kreasi Daur Malang
  {
    id: "seed-prod-07",
    sellerIndex: 2,
    title: "Lampu Meja Vintage Upcycle Botol Kaca & Kap Linen",
    description:
      "Lampu tidur estetik hasil upcycle botol kaca tebal dipadukan dengan kap kain linen krem. Sudah dilengkapi fitting E27, saklar on/off, dan bohlam LED warm white 5W.",
    price: 165000,
    condition: "NEW_SEALED",
    category: "Dekorasi & Kerajinan",
    subcategory: "Lampu",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 4,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Kreasi Daur Malang",
    yearOfPurchase: 2025,
    usageDuration: "Baru (produk upcycle)",
    reasonForSelling: "Karya kerajinan ramah lingkungan",
    defects: "Tidak ada",
  },
  {
    id: "seed-prod-08",
    sellerIndex: 2,
    title: "Set 3 Vas & Pot Keramik Minimalis Preloved",
    description:
      "Koleksi 3 vas keramik matte warna earth-tone cocok untuk tanaman hias indoor atau bunga kering. Tidak retak dan tidak gompal, bersih siap pajang.",
    price: 145000,
    condition: "LIKE_NEW",
    category: "Kaca & Keramik",
    subcategory: "Vas & Pot",
    images: [
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 2,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Handmade",
    yearOfPurchase: 2024,
    usageDuration: "6 bulan pajangan",
    reasonForSelling: "Decluttering ruang tamu",
    defects: "Tidak ada",
  },
  {
    id: "seed-prod-09",
    sellerIndex: 2,
    title: "Kotak Organizer Meja dari Kertas Daur Ulang & Bambu",
    description:
      "Organizer alat tulis dan dokumen ukuran A4 berbahan karton tebal daur ulang berlapis anyaman bambu. Rapi, ringan, dan ramah lingkungan.",
    price: 85000,
    condition: "NEW_SEALED",
    category: "Kertas/Karton",
    subcategory: "Organizer",
    images: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 6,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: false,
    brand: "Kreasi Daur Malang",
    yearOfPurchase: 2025,
    usageDuration: "Baru",
    reasonForSelling: "Produk kerajinan daur ulang",
    defects: "Tidak ada",
  },

  // Seller 3: Kain & Preloved Estetik
  {
    id: "seed-prod-10",
    sellerIndex: 3,
    title: "Jaket Denim Vintage Levi's Preloved Ukuran L",
    description:
      "Jaket denim warna medium wash bahan tebal dan nyaman. Semua kancing utuh, jahitan kuat, sudah dicuci laundry bersih dan wangi siap pakai.",
    price: 275000,
    condition: "VERY_GOOD",
    category: "Kain",
    subcategory: "Jaket",
    images: [
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 1,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Levi's",
    yearOfPurchase: 2022,
    usageDuration: "2 tahun pemakaian terawat",
    reasonForSelling: "Ukuran sudah kebesaran",
    defects: "Fading alami khas denim vintage",
  },
  {
    id: "seed-prod-11",
    sellerIndex: 3,
    title: "Tote Bag Kanvas Upcycle Patchwork Muat Laptop 15 Inch",
    description:
      "Tote bag harian dibuat dari perca kain kanvas tebal dan denim daur ulang. Ada kompartemen laptop berlapis busa tipis dan resleting utama.",
    price: 120000,
    condition: "NEW_SEALED",
    category: "Kain",
    subcategory: "Tas",
    images: [
      "https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 4,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Kain Estetik",
    yearOfPurchase: 2025,
    usageDuration: "Baru (upcycle)",
    reasonForSelling: "Produksi rutin UMKM tekstil daur ulang",
    defects: "Tidak ada",
  },
  {
    id: "seed-prod-12",
    sellerIndex: 3,
    title: "Tas Selempang Kulit Asli Pull-Up Preloved Cokelat Tua",
    description:
      "Messenger bag kulit sapi asli warna dark brown, muat tablet 11 inch dan buku catatan. Kulit makin lentur dengan patina alami, resleting YKK lancar.",
    price: 420000,
    condition: "GOOD",
    category: "Kulit",
    subcategory: "Tas Kulit",
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 1,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Lokal Garut",
    yearOfPurchase: 2023,
    usageDuration: "1,5 tahun",
    reasonForSelling: "Jarang dipakai kerja",
    defects: "Goresan halus khas kulit pull-up",
  },

  // Seller 4: Workshop Logam & Rumah
  {
    id: "seed-prod-13",
    sellerIndex: 4,
    title: "Sepeda Lipat Element Ecosmo 8 Speed Preloved Terawat",
    description:
      "Sepeda lipat rangka alloy ringan ukuran roda 20 inch. Rem cakram depan-belakang pakem, shifter lancar, ban masih tebal. Siap gowes keliling kota atau car free day.",
    price: 2350000,
    condition: "VERY_GOOD",
    category: "Logam",
    subcategory: "Sepeda",
    images: [
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 1,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Element",
    yearOfPurchase: 2023,
    usageDuration: "1 tahun gowes santai akhir pekan",
    reasonForSelling: "Pindah ke sepeda roadbike",
    defects: "Lecet kecil di tiang sadel akibat lipat-buka",
  },
  {
    id: "seed-prod-14",
    sellerIndex: 4,
    title: "Teko Kopi Leher Angsa Stainless Steel 600ml + Termometer",
    description:
      "Gooseneck kettle bahan stainless steel 304 anti karat untuk seduh kopi manual V60. Sudah ada termometer analog di tutup, bisa dipakai di kompor gas maupun listrik.",
    price: 175000,
    condition: "LIKE_NEW",
    category: "Logam",
    subcategory: "Peralatan Dapur",
    images: [
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 2,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Brewista Style",
    yearOfPurchase: 2024,
    usageDuration: "4 bulan",
    reasonForSelling: "Sudah beli teko elektrik",
    defects: "Tidak ada",
  },
  {
    id: "seed-prod-15",
    sellerIndex: 4,
    title: "Komposter Ember Tumpuk 20L Bahan Plastik HDPE Daur Ulang",
    description:
      "Set ember komposter rumah tangga lengkap dengan keran lindi dan saringan pemisah sampah organik. Bahan plastik HDPE tebal tahan cuaca, cocok untuk mengolah sisa dapur jadi pupuk cair.",
    price: 135000,
    condition: "NEW_SEALED",
    category: "Plastik",
    subcategory: "Perlengkapan Kebun",
    images: [
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 8,
    locationCity: "Kota Malang",
    locationProvince: "Jawa Timur",
    meetupAvailable: true,
    brand: "Bekasin Eco",
    yearOfPurchase: 2025,
    usageDuration: "Baru (plastik HDPE daur ulang)",
    reasonForSelling: "Mendukung pengolahan sampah organik rumah tangga",
    defects: "Tidak ada",
  },
];

async function main() {
  const defaultPassword = await bcrypt.hash("SellerBekasin123!", 10);
  const sellerUsers = [];

  for (const s of SELLERS) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {
        name: s.name,
        phoneNumber: s.phoneNumber,
        bio: s.bio,
        image: s.image,
        role: "SELLER",
        sellerApplicationStatus: "APPROVED",
      },
      create: {
        email: s.email,
        name: s.name,
        password: defaultPassword,
        phoneNumber: s.phoneNumber,
        bio: s.bio,
        image: s.image,
        role: "SELLER",
        provider: "credentials",
        emailVerified: new Date(),
        sellerApplicationStatus: "APPROVED",
      },
    });

    await prisma.storeProfile.upsert({
      where: { userId: user.id },
      update: {
        storeName: s.store.storeName,
        slug: s.store.slug,
        description: s.store.description,
        location: s.store.location,
        logoUrl: s.image,
        latitude: s.store.latitude,
        longitude: s.store.longitude,
      },
      create: {
        userId: user.id,
        storeName: s.store.storeName,
        slug: s.store.slug,
        description: s.store.description,
        location: s.store.location,
        logoUrl: s.image,
        latitude: s.store.latitude,
        longitude: s.store.longitude,
      },
    });

    sellerUsers.push(user);
  }

  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    const seller = sellerUsers[p.sellerIndex];
    const publishedAt = new Date(Date.now() - i * 6 * 60 * 60 * 1000);

    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        title: p.title,
        description: p.description,
        price: p.price,
        condition: p.condition,
        category: p.category,
        subcategory: p.subcategory,
        images: p.images,
        stock: p.stock,
        isPublished: true,
        isSold: false,
        sellerId: seller.id,
        locationCity: p.locationCity,
        locationProvince: p.locationProvince,
        meetupAvailable: p.meetupAvailable,
        brand: p.brand,
        yearOfPurchase: p.yearOfPurchase,
        usageDuration: p.usageDuration,
        reasonForSelling: p.reasonForSelling,
        defects: p.defects,
        publishedAt,
      },
      create: {
        id: p.id,
        title: p.title,
        description: p.description,
        price: p.price,
        condition: p.condition,
        category: p.category,
        subcategory: p.subcategory,
        images: p.images,
        stock: p.stock,
        isPublished: true,
        isSold: false,
        sellerId: seller.id,
        locationCity: p.locationCity,
        locationProvince: p.locationProvince,
        meetupAvailable: p.meetupAvailable,
        brand: p.brand,
        yearOfPurchase: p.yearOfPurchase,
        usageDuration: p.usageDuration,
        reasonForSelling: p.reasonForSelling,
        defects: p.defects,
        publishedAt,
      },
    });
  }

  console.log("=== Seed Produk Bekasin Selesai ===");
  console.log(`Akun Seller & Toko dibuat/diperbarui: ${sellerUsers.length}`);
  console.log(`Produk dibuat/diperbarui: ${PRODUCTS.length}`);
  console.log("Password default seluruh akun seller: SellerBekasin123!");
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed produk:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
