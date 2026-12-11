Pengecekan code manual sudah sampai app/cart

# Dokumentasi Lengkap & Audit Kode — Bekasin

> **Bekasin** adalah platform ekosistem *circular economy* (ekonomi sirkular) berbasis web yang menggabungkan **marketplace barang bekas**, **direktori mitra reparasi/pengrajin daur ulang**, **pemetaan WebGIS fasilitas pengelolaan sampah & wilayah kecamatan (area Malang)**, **artikel edukasi 3R**, serta **asisten AI (Eco Helper)**.

---

## 1. Ringkasan Proyek & Tech Stack

| Komponen | Teknologi yang Digunakan | Catatan Aktual di Kode |
|---|---|---|
| **Framework Full-Stack** | Next.js `14.2.3` (App Router) + TypeScript `5.8` | Ada 1 file legacy di `pages/_document.js` dan file config ganda (`next.config.js` & `next.config.ts`) |
| **Styling & UI** | Tailwind CSS `4.1`, Headless UI, Framer Motion, React Hot Toast | Menggunakan 3 library ikon sekaligus (`lucide-react`, `react-icons`, `@fortawesome/*`) |
| **Database & ORM** | PostgreSQL (Neon) + Prisma ORM `6.13` | 19 model tabel di [prisma/schema.prisma](file:///f:/Projects%20Code/bekasin-main/prisma/schema.prisma) |
| **Autentikasi** | NextAuth.js `4.24` (JWT Strategy) | Mendukung Google OAuth, Credentials (Email/Password), dan Email Magic Link |
| **State Management** | Zustand `5.0` (persisted `localStorage`) | Digunakan untuk keranjang belanja di [app/store/cartStore.ts](file:///f:/Projects%20Code/bekasin-main/app/store/cartStore.ts) |
| **Storage Media** | Vercel Blob (`@vercel/blob`) | Upload gambar produk, toko, banner, avatar via [app/api/upload/route.ts](file:///f:/Projects%20Code/bekasin-main/app/api/upload/route.ts) |
| **WebGIS & Routing** | Leaflet, Leaflet Routing Machine, Turf.js, OpenRouteService | Data poligon kecamatan Malang (`malang.json` ~3.9 MB) & 4 dataset fasilitas sampah |
| **AI Chatbot** | Vercel AI SDK (`ai`) + Groq (`@ai-sdk/groq`, `llama3-8b-8192`) | Menjawab pertanyaan produk, mitra, artikel, & statistik langsung dari DB |
| **Email** | Nodemailer (SMTP) | Verifikasi OTP registrasi & magic link login |

---

## 2. Arsitektur & Struktur Folder Utama

```text
bekasin-main/
├── app/
│   ├── api/                  # REST API Route Handlers (Auth, Products, Orders, MyStore, Mitra, Admin, GIS, AI Chat, CS Chat)
│   ├── admin/                # Dashboard Admin (Artikel, Banner, Kecamatan, Approval Seller & Mitra, Pesan CS)
│   ├── mystore/              # Dashboard Penjual (Listings, Orders, Materials/StoreOffer, Reviews, Store Settings)
│   ├── mitra/                # Publik & Dashboard Mitra Reparasi/Pengrajin (Portfolio Works, Services, MaterialNeeds)
│   ├── maps/                 # WebGIS Interaktif + GeoJSON Malang + Bank Sampah/TPA/TPST3R + Routing
│   ├── kecamatan/[id]/       # Halaman profil detail per kecamatan + daftar toko & mitra di wilayahnya
│   ├── products/[slug]/      # Halaman detail produk, varian, ulasan, info toko
│   ├── store/[id]/           # Halaman profil publik toko penjual
│   ├── cart/ & checkout/     # Alur keranjang belanja & pembuatan pesanan
│   ├── profile/              # Profil pembeli, alamat, riwayat pesanan, wishlist, ulasan, keamanan
│   ├── article/              # Portal artikel edukasi 3R & lingkungan
│   ├── register-seller/      # Form pengajuan menjadi Seller
│   ├── register-mitra/       # Form pendaftaran Mitra + pilih titik koordinat di peta
│   └── store/cartStore.ts    # Zustand store untuk keranjang belanja
├── lib/
│   ├── auth.ts               # Konfigurasi NextAuth utama (dipakai oleh [...nextauth]/route.ts)
│   ├── authOptions.ts        # Duplikat konfigurasi NextAuth (masih di-import 19 file!)
│   └── prisma.ts             # Singleton Prisma Client
└── prisma/
    └── schema.prisma         # Skema database PostgreSQL (19 model + 6 enum)
```

---

## 3. Struktur Database (Skema Prisma)

Database PostgreSQL dikelola lewat [prisma/schema.prisma](file:///f:/Projects%20Code/bekasin-main/prisma/schema.prisma) dengan **4 domain besar**:

### A. Domain Pengguna & Autentikasi
- **`User`**: Data akun (`id`, `name`, `email`, `password`, `role`: `USER` / `SELLER` / `ADMIN`, `phoneNumber`, `bio`) serta status pengajuan seller (`sellerApplicationStatus`, `sellerApplicationData`, `sellerApplicationNotes`).
- **`Account`, `Session`, `VerificationToken`**: Tabel standar NextAuth + penyimpanan kode OTP verifikasi email.
- **`Address`**: Buku alamat pengiriman pembeli (mendukung `isPrimary`).

### B. Domain Marketplace (E-Commerce Barang Bekas)
- **`StoreProfile`**: Profil toko milik seller (`storeName`, `slug`, `logoUrl`, `bannerUrl`, `location`, `latitude`, `longitude`, `contactInfo`, `socialMedia`).
- **`Product`**: Katalog barang bekas lengkap dengan metadata khusus barang second (`condition`: `NEW_SEALED` s/d `FAIR`, `brand`, `yearOfPurchase`, `usageDuration`, `reasonForSelling`, `defects`, `meetupAvailable`, `stock`, `isPublished`, `isSold`, `views`).
- **`ProductVariant`**: Varian produk (warna/ukuran, `additionalPrice`, `stock`, `sku`).
- **`Order` & `OrderItem`**: Data transaksi pembelian (`totalAmount`, `status`, `customerName`, `shippingAddress`, `shippingCost`, `shippingMethod`, `paymentMethod`, `orderNotes`) dan daftar item yang dibeli.
- **`WishlistItem`**: Daftar produk favorit pembeli.
- **`Review`**: Rating & komentar pembeli pada produk (mendukung lampiran foto & `response` balasan seller).

### C. Domain Ekosistem Circular Economy (Mitra & Pertukaran Material)
- **`Partner`**: Profil mitra reparasi/pengrajin (`businessName`, `status`: `PENDING`/`APPROVED`/`REJECTED`, `latitude`, `longitude`, `expertise` JSON, `notificationSettings`).
- **`PartnerWork`**: Portofolio hasil karya/reparasi mitra.
- **`Service`**: Daftar jasa layanan yang ditawarkan mitra beserta estimasi harga.
- **`MaterialNeed`**: Daftar **kebutuhan bahan bekas/limbah** yang dicari oleh Mitra pengrajin.
- **`StoreOffer`**: Daftar **penawaran material/bahan bekas** yang tersedia dari Seller/Toko (menghubungkan suplai toko dengan kebutuhan mitra).

### D. Domain WebGIS, Konten, & Dukungan
- **`KecamatanDetail`**: Data profil wilayah per kecamatan (luas, penduduk, potensi utama, statistik toko & mitra, galeri).
- **`Article`, `Category`, `Tag`, `Bookmark`**: CMS artikel edukasi 3R & lingkungan.
- **`Banner`**: Banner promosi dinamis di beranda.
- **`CsMessage`**: Pesan Customer Service dari pengguna ke admin (`UNREAD`, `READ`, `REPLIED`).

---

## 4. Alur Fitur End-to-End Berdasarkan Peran (Role)

```mermaid
flowchart LR
    Guest["Pengguna / Pembeli (USER)"] -->|Cari & Filter| Marketplace["Marketplace & Detail Produk"]
    Guest -->|Eksplorasi Peta| WebGIS["WebGIS Malang (Toko, Mitra, Bank Sampah, TPA)"]
    Guest -->|Tanya AI| AI["Eco Helper (Groq LLM)"]
    Marketplace -->|Cart Zustand -> Checkout| Order["Order & Riwayat Pesanan"]
    Guest -->|Ajukan Toko| Admin["Admin Panel (ADMIN)"]
    Guest -->|Daftar Mitra| Admin
    Admin -->|Approve Seller| Seller["Dashboard Seller (/mystore)"]
    Admin -->|Approve Mitra| Mitra["Dashboard Mitra (/mitra/dashboard)"]
    Seller <-->|StoreOffer <-> MaterialNeed| Mitra
```

### 1. Pembeli / Pengguna Umum (`USER`)
1. **Registrasi & Login**: Daftar via email + kode verifikasi OTP (`/api/auth/send-verification-code` → `verify-code` → `register`), login via Credentials, Google OAuth, atau Magic Link.
2. **Eksplorasi & Pencarian**: Beranda menampilkan Banner aktif, SearchBar dengan *autocomplete suggestions* (`/api/search/suggestions`), katalog produk terbaru, peta interaktif, dan artikel 3R terbaru.
3. **Keranjang & Checkout**: Tambah produk ke keranjang (`useCartStore` di `localStorage`), pilih item yang mau di-checkout, isi alamat & metode pengiriman/pembayaran, lalu submit ke `POST /api/orders` (mengurangi stok produk).
4. **Profil & Pasca-Transaksi**: Kelola alamat (`/profile/address`), pantau pesanan (`/profile/orders`), simpan wishlist (`/profile/wishlist`), beri ulasan produk (`/profile/reviews`), dan ganti password (`/profile/setting/security`).
5. **WebGIS Interaktif (`/maps` & `/kecamatan/[id]`)**:
   - Menampilkan layer poligon kecamatan Malang (`malang.json`), marker **Toko**, **Mitra**, **Bank Sampah**, **TPST3R**, **TPA**, dan **Lembaga TPA**.
   - Menggunakan Turf.js (`booleanPointInPolygon`) di `/api/kecamatan/[namaKecamatan]/mitra` dan `/toko` untuk memfilter entitas yang berada di dalam poligon kecamatan tertentu.
   - Fitur **Routing** dari lokasi GPS pengguna ke titik tujuan via Leaflet Routing Machine / OpenRouteService.
6. **Eco Helper (AI Chatbot) & CS Chat**: Chatbot AI berbasis Groq di `/api/chat` yang melakukan query langsung ke database (produk terbaru/termurah, mitra per kota, statistik platform, artikel) lalu menyusun jawaban natural. Ada juga CS Chat ke admin (`/api/cs-chat`).

### 2. Penjual (`SELLER`) — `/mystore`
1. **Pengajuan**: User mengajukan diri di `/register-seller` → status menjadi `PENDING` → Admin menyetujui di `/admin/seller-applications` → role berubah jadi `SELLER` dan `StoreProfile` otomatis dibuat.
2. **Manajemen Produk (`/mystore/listings`)**: CRUD produk lengkap (kondisi, cacat, alasan jual, varian, upload multi-gambar ke Vercel Blob, toggle publish/draft).
3. **Manajemen Pesanan (`/mystore/orders`)**: Melihat pesanan masuk yang memuat produk tokonya dan memperbarui status pesanan.
4. **Penawaran Material (`/mystore/materials`)**: Mengelola `StoreOffer` untuk menawarkan stok bahan bekas ke mitra pengrajin.
5. **Ulasan & Pengaturan Toko**: Membalas ulasan pembeli (`/mystore/reviews`) dan mengatur profil toko + titik koordinat peta (`/mystore/store-settings`).

### 3. Mitra Reparasi / Pengrajin (`Partner`) — `/mitra/dashboard`
1. **Pendaftaran**: User mendaftar di `/register-mitra` lengkap dengan pemilihan titik koordinat di peta → menunggu approval Admin.
2. **Dashboard Mitra**: Mengelola profil usaha, keahlian (`expertise`), portofolio karya (`PartnerWork`), daftar jasa (`Service`), daftar kebutuhan material (`MaterialNeed`), lokasi GPS, dan pengaturan notifikasi.

### 4. Administrator (`ADMIN`) — `/admin`
- Dashboard statistik platform (`/api/admin/stats`).
- Persetujuan/penolakan pengajuan **Seller** dan **Mitra**.
- CRUD **Artikel** (rich text dengan React Quill), **Banner** beranda, dan **Detail Kecamatan**.
- Membaca dan membalas pesan **Customer Service** (`/admin/messages`).

---

## 5. Status Kelengkapan Fitur Saat Ini

| Status | Fitur / Halaman |
|---|---|
| **Sudah Berjalan (Fungsional)** | Auth (Google/Credentials/Email), Katalog & Search Produk, Detail Produk & Toko, Cart & Checkout, Profil & Alamat & Wishlist, Dashboard Seller (Listings, Orders, Materials, Reviews, Store Settings), Dashboard Mitra (Profile, Works, Services, Materials), WebGIS Peta Malang & Fasilitas Sampah & Routing, Artikel 3R, Eco Helper AI, Admin Panel |
| **Parsial / Perlu Penyempurnaan** | Checkout belum terintegrasi Payment Gateway (masih status `pending` manual); Nomor resi pengiriman (`trackingNumber`) diminta di API tapi belum ada kolomnya di DB; Analytics & Payouts Seller memakai data terbatas |
| **Masih Placeholder (15 baris)** | `/mystore/messages`, `/mystore/promotions`, `/mystore/sales-report` (dan sub-halamannya), `/mystore/store-settings/policy`, `/shipping`, `/profile` (pengaturan sudah dipusatkan di `/mystore/store-settings`) |

---

## 6. Hasil Audit & Code Review (`/ponytail-audit` & `/ponytail-review`)

Asumsi beban sistem: **aplikasi web publik berskala kecil–menengah (puluhan hingga ratusan pengguna aktif harian, berjalan di Vercel serverless + PostgreSQL Neon)**.

### 🔴 Must Fix (Kritis — Keamanan, Bug Logika, & Risiko Data)

1. **Manipulasi harga saat checkout (Price Tampering)** (`app/api/orders/route.ts:L51-92`)
   - **Apa ini:** Endpoint pembuatan pesanan baru (`POST /api/orders`).
   - **Masalah:** Harga per item (`item.price`) dan `totalAmount` diambil langsung dari payload JSON yang dikirim client, tidak dihitung ulang dari `product.price` di database. Penyerang bisa mengirim `price: 0` dan `totalAmount: 0`.
   - **Perbaikan:** Ambil `price` dari query `prisma.product.findMany`, hitung subtotal + `shippingCost` di server, dan abaikan `price`/`totalAmount` dari body request.
   - **Dampak jika dilewati:** Pembeli dapat membeli barang apa saja secara gratis.

2. **7 Endpoint Admin tanpa pengecekan autentikasi & role** (`app/api/admin/banner/**`, `kecamatan-details/**`, `messages/**`, `reply/route.ts`)
   - **Apa ini:** API untuk membuat/mengubah/menghapus banner, detail kecamatan, serta membaca & membalas pesan CS.
   - **Masalah:** Ketujuh route tersebut tidak memanggil `getAuthSession()` maupun memeriksa `session.user.role === "ADMIN"`. Siapa saja di internet bisa memodifikasi konten beranda atau membaca pesan semua pengguna.
   - **Perbaikan:** Tambahkan guard `const session = await getAuthSession(); if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });` di setiap handler.
   - **Dampak jika dilewati:** Defacement banner homepage, kebocoran data pesan pengguna, dan penghapusan data kecamatan oleh pihak luar.

3. **Pengambilalihan akun OAuth tanpa verifikasi (Account Takeover)** (`app/api/auth/register/route.ts:L38-62`)
   - **Apa ini:** Endpoint pendaftaran akun dengan email & password.
   - **Masalah:** Jika email sudah terdaftar lewat Google OAuth dan belum punya password (`hasOAuthOnly`), endpoint langsung memasang password baru dari request body tanpa mengecek apakah pengirim benar-benar pemilik email (tidak ada token verifikasi OTP yang dicek di route ini).
   - **Perbaikan:** Tolak `POST /api/auth/register` untuk email yang sudah terdaftar (kembalikan `409 Conflict`). Penambahan password untuk akun OAuth hanya boleh dilakukan dari halaman profil saat user sudah login.
   - **Dampak jika dilewati:** Siapa pun yang tahu alamat email pengguna Google di Bekasin bisa memasang password sendiri lalu login ke akun korban.

4. **Seller lain bisa melihat detail pesanan orang lain (IDOR)** (`app/api/orders/[orderId]/route.ts:L78-86`)
   - **Apa ini:** Endpoint `GET /api/orders/[orderId]` untuk melihat detail pesanan (nama, alamat, nomor HP, item).
   - **Masalah:** Kondisi `if (session.user.role !== "SELLER" && order.userEmail !== session.user.email)` mengizinkan **semua** user dengan role `SELLER` membuka pesanan siapa saja, meskipun produk di pesanan itu bukan miliknya.
   - **Perbaikan:** Batasi endpoint ini hanya untuk pemilik pesanan (`order.userEmail === session.user.email`) atau admin; seller sudah memiliki endpoint khusus `/api/mystore/orders/[orderId]` yang memvalidasi `sellerId`.
   - **Dampak jika dilewati:** Kebocoran data pribadi (alamat rumah & nomor telepon) pembeli ke seller lain.

5. **Race condition stok & `isSold` tidak pernah diperbarui** (`app/api/orders/route.ts:L52-104`)
   - **Apa ini:** Pengecekan stok dan pengurangan stok saat checkout.
   - **Masalah:** Cek stok dilakukan di luar `prisma.$transaction`, lalu di dalam transaksi langsung `decrement` tanpa syarat `stock >= quantity`. Jika 2 pembeli checkout bersamaan, stok bisa menjadi negatif. Selain itu, `isSold` tidak pernah diubah menjadi `true` saat stok habis (`0`).
   - **Perbaikan:** Pindahkan pengecekan ke dalam `$transaction` menggunakan `updateMany` dengan filter `where: { id, stock: { gte: item.quantity }, isPublished: true, isSold: false }` dan cek `count === 1`, lalu set `isSold: true` jika stok tersisa 0.
   - **Dampak jika dilewati:** *Overselling* (barang bekas yang stoknya cuma 1 terjual ke 2 orang sekaligus).

6. **Nomor resi wajib diisi tapi dibuang, & format status order tidak konsisten** (`app/api/orders/route.ts:L74`, `app/api/mystore/orders/[orderId]/route.ts:L201-217`)
   - **Apa ini:** Manajemen status pesanan oleh seller.
   - **Masalah:** Order dibuat dengan status `"pending"` (huruf kecil), sementara update status seller memvalidasi enum `OrderStatus` (`PENDING`, `SHIPPED` huruf besar). Selain itu, saat seller mengubah status ke `SHIPPED`, API mewajibkan `trackingNumber` tetapi tidak menyimpannya ke database (`console.log("Tracking number update is no longer supported")`).
   - **Perbaikan:** Samakan status order menggunakan enum `OrderStatus` di Prisma, dan tambahkan kolom `trackingNumber String?` di model `Order` jika fitur resi dipakai.
   - **Dampak jika dilewati:** Filter status pesanan meleset dan nomor resi yang diinput seller hilang begitu saja.

7. **Endpoint CS Chat bisa dipakai membuat akun user sembarangan** (`app/api/cs-chat/route.ts:L10-22`)
   - **Apa ini:** Endpoint kirim pesan Customer Service.
   - **Masalah:** Menerima `userEmail` langsung dari body tanpa autentikasi dan otomatis memanggil `prisma.user.create()` jika email belum ada.
   - **Perbaikan:** Wajibkan `getAuthSession()` dan gunakan `session.user.id` (atau simpan pesan tamu di kolom terpisah tanpa membuat record `User`).
   - **Dampak jika dilewati:** Database tabel `users` bisa dipenuhi ribuan akun spam/bot.

### 🟡 Should Fix (Kualitas, Performa, & Kebersihan Kode)

8. **Konfigurasi NextAuth terbelah di 2 file berbeda** (`lib/auth.ts` vs `lib/authOptions.ts`)
   - **Masalah:** 31 file mengimpor `lib/auth.ts` (yang dipakai NextAuth), sementara 19 file masih mengimpor `lib/authOptions.ts` yang perilakunya berbeda (tidak menyegarkan `role` dari DB di `session` callback dan masih ada email admin di-hardcode di `lib/authOptions.ts:L206`).
   - **Perbaikan:** Arahkan semua 19 import ke `@/lib/auth` (`getAuthSession`), lalu hapus `lib/authOptions.ts`.

9. **10 API route membuat `new PrismaClient()` sendiri** (`app/api/chat/route.ts:L9`, `app/api/cs-chat/**`, `app/api/admin/messages/**`, `app/api/products/search/route.ts:L5`, dll.)
   - **Masalah:** Tidak memakai singleton `lib/prisma.ts`. Di lingkungan serverless (Vercel), ini memicu kebocoran koneksi ke PostgreSQL/Neon.
   - **Perbaikan:** Ganti semua `new PrismaClient()` dengan `import prisma from "@/lib/prisma"`.

10. **Upload SVG publik berisiko Stored XSS** (`app/api/upload/route.ts:L97`)
    - **Masalah:** Mengizinkan upload `image/svg+xml` secara publik. File SVG dapat disisipi tag `<script>` yang dieksekusi jika dibuka langsung.
    - **Perbaikan:** Hapus `"image/svg+xml"` dari daftar `validTypes` pada endpoint upload pengguna.

11. **Zero automated tests untuk logika kritis** (seluruh repo)
    - **Masalah:** Tidak ada satu pun file unit/integration test untuk alur checkout, auth, atau perhitungan poligon GIS.
    - **Perbaikan:** Tambahkan minimal 3–5 test untuk `POST /api/orders` (harga & stok), auth guard admin, dan perhitungan titik poligon.

12. **Ketidaksesuaian versi & dependency tidak terpakai** (`package.json`, `next.config.ts`)
    - **Masalah:** `mapbox-gl`, `@google/generative-ai`, `@auth/prisma-adapter`, dan `resend` terpasang tetapi tidak dipakai (0 pemakaian efektif). `next.config.ts` ada bersamaan dengan `next.config.js` di Next.js 14. Versi `@types/react` (`19`) dan `eslint-config-next` (`15`) tidak cocok dengan `react@18` dan `next@14`.
    - **Perbaikan:** Hapus 4 dependency tak terpakai, hapus `next.config.ts`, dan selaraskan versi `@types/react` ke `^18` serta `eslint-config-next` ke `14.2.3`.

13. **Halaman placeholder kosong di Dashboard Seller** (`app/mystore/messages`, `promotions`, `sales-report`)
    - **Masalah:** 12 file `page.tsx` hanya berisi ~15 baris placeholder tanpa backend.
    - **Perbaikan:** Sembunyikan link navigasi menuju halaman yang belum diimplementasi agar tidak membingungkan pengguna/penguji.

### 🟢 Nice to Have (Optimasi)

14. **File GeoJSON `malang.json` terlalu besar (~3.9 MB)** (`app/maps/json/malang.json`)
    - **Perbaikan:** Sederhanakan geometri poligon (mis. pakai Mapshaper/TopoJSON) agar ukuran turun ke ~200–400 KB sehingga loading peta jauh lebih cepat, terutama di jaringan seluler.
15. **Model AI & URL di Chatbot perlu diperbarui** (`app/api/chat/route.ts:L34,759`)
    - **Perbaikan:** Perbaiki link produk dari `/product/${id}` menjadi `/products/${id}` sesuai route aplikasi, dan ganti model `llama3-8b-8192` ke model Groq terbaru (mis. `llama-3.1-8b-instant` atau `llama-3.3-70b-versatile`).

---

## 7. Daftar Fitur yang Berpotensi Ditambahkan

Daftar ini disusun berdasarkan relevansi dengan konsep **Circular Economy + Marketplace + WebGIS** agar bisa dipilih sesuai kebutuhan pengembangan lanjutan maupun Tugas Akhir:

### Prioritas Tinggi (Nilai Bisnis & Kelengkapan Inti)
1. **Integrasi Payment Gateway (Midtrans / Xendit Sandbox)**: Pembayaran otomatis via QRIS, Virtual Account, dan E-Wallet lengkap dengan webhook update status `UNPAID` → `PAID`.
2. **Real-Time Chat Pembeli ↔ Penjual & Seller ↔ Mitra**: Mengisi fitur `/mystore/messages` yang masih placeholder, termasuk fitur **Nego Harga** (sangat khas jual-beli barang bekas).
3. **Pelacakan Pengiriman & Resi Nyata**: Menambah kolom `trackingNumber`, estimasi ongkir (RajaOngkir/Biteship), dan tombol "Pesanan Diterima" oleh pembeli.
4. **Matching Otomatis Material (`StoreOffer` ↔ `MaterialNeed`)**: Notifikasi otomatis ketika ada Toko yang menawarkan bahan bekas yang cocok dengan daftar kebutuhan Mitra pengrajin di kecamatan terdekat.

### Prioritas Menengah (Nilai Inovasi / Diferensiasi TA)
5. **AI Visual Inspector / Auto-Listing Barang Bekas**: Pengguna memfoto barang bekas lewat kamera HP → AI vision mendeteksi kategori, memperkirakan kondisi barang, membuat draf deskripsi, dan memberi saran rentang harga.
6. **Kalkulator Dampak Lingkungan (*Eco-Impact Tracker*)**: Menghitung estimasi kg limbah yang berhasil dicegah masuk TPA serta estimasi penghematan emisi $\text{CO}_2$ dari setiap transaksi barang bekas & reparasi yang diselesaikan user.
7. **Sistem Poin & Gamifikasi (*Eco-Points*)**: Poin reward saat user bertransaksi barang bekas, menyetor ke Bank Sampah (scan QR), atau membaca artikel 3R; dapat ditukar voucher potongan ongkir.
8. **Notifikasi Push (Firebase Cloud Messaging)**: Pemberitahuan real-time saat pesanan dibayar, dikirim, dibalas chat-nya, atau pengajuan seller/mitra disetujui admin.

### Prioritas Lanjutan (Skala Ekosistem)
9. **Booking Jasa Reparasi Mitra**: Memungkinkan pengguna memesan jasa perbaikan langsung dari profil Mitra (tidak hanya melihat kontak telepon).
10. **Crowdsourcing Titik Bank Sampah / TPST3R**: Pengguna dapat mengusulkan lokasi fasilitas sampah baru lewat GPS HP, lalu diverifikasi Admin sebelum tampil di peta.
