# Rancangan Implementasi Tugas Akhir D3 (Vokasi) — Bekasin Mobile (Android)

Dokumen ini merupakan cetak biru (*blueprint*) pengembangan proyek **Bekasin** (yang sebelumnya berupa web lomba OLIVIA) menjadi **Tugas Akhir D3 (Vokasi)** dengan **output utama Aplikasi Android**, dengan tetap memanfaatkan backend web Next.js dan database PostgreSQL yang sudah ada.

---

## 1. Rekomendasi Judul Tugas Akhir D3

Untuk jenjang **D3 (Vokasi)**, judul sebaiknya menekankan **implementasi nyata (*Rancang Bangun* / *Pengembangan*)**, **platform yang jelas (Android)**, **teknologi/fitur kunci**, serta **konteks studi kasus yang terukur**. Pilih salah satu sesuai fokus yang paling ingin kamu tonjolkan saat sidang:

1. **Fokus Marketplace + GIS (Paling Kuat & Unik — Direkomendasikan):**
   > *"Rancang Bangun Aplikasi Android Marketplace Barang Bekas dan Pemetaan Ekosistem Daur Ulang Berbasis Location-Based Service (Studi Kasus: Bekasin Wilayah Malang Raya)"*
2. **Fokus Circular Economy & Integrasi Web-Mobile:**
   > *"Pengembangan Aplikasi Mobile Android 'Bekasin' Sebagai Ekosistem Ekonomi Sirkular Berbasis REST API Terintegrasi dengan Sistem Web"*
3. **Fokus Fitur Cerdas (Jika Menambahkan AI Eco Helper / Auto-Listing Kamera):**
   > *"Rancang Bangun Aplikasi Android Jual-Beli Barang Bekas dan Direktori Mitra Reparasi Dilengkapi Asisten AI Berbasis REST API (Studi Kasus: Platform Bekasin)"*

---

## 2. Kerangka Proposal TA (Ringkas & Siap Pakai)

### A. Latar Belakang Singkat
- Tingginya volume barang layak pakai yang berakhir menjadi sampah dan kurangnya konektivitas antara pemilik barang bekas, pembeli, pengrajin/mitra reparasi, serta fasilitas pengelolaan sampah (Bank Sampah, TPST3R, TPA).
- Platform web **Bekasin** sebelumnya sudah dibangun, tetapi pengguna di lapangan (memfoto barang bekas, mencari Bank Sampah terdekat saat di jalan, navigasi GPS ke lokasi toko/mitra) jauh lebih membutuhkan **akses mobile berbasis Android** dibandingkan membuka browser desktop.

### B. Rumusan Masalah
1. Bagaimana merancang dan membangun aplikasi Android **Bekasin** yang terintegrasi dengan backend dan database PostgreSQL yang telah tersedia?
2. Bagaimana mengimplementasikan fitur *Location-Based Service* (LBS) pada Android untuk memetakan lokasi toko barang bekas, mitra reparasi, dan fasilitas pengelolaan sampah terdekat beserta rute navigasinya?
3. Bagaimana memastikan keamanan dan konsistensi data transaksi antara aplikasi Android dan sistem web yang berbagi satu database?

### C. Batasan Masalah (Sangat Penting untuk D3 agar Scope Tidak Melebar!)
Agar TA selesai tepat waktu dan mudah dipertanggungjawabkan saat sidang:
1. Aplikasi Android difokuskan untuk peran **Pembeli (`USER`)** dan **Penjual (`SELLER`)** (atau fokus **Pembeli + Eksplorasi Peta & Mitra**, sementara manajemen **Admin** tetap menggunakan Web Dashboard yang sudah ada).
2. Integrasi backend menggunakan **REST API** dari proyek web Next.js + PostgreSQL (Prisma) yang telah dimodifikasi agar mendukung autentikasi token mobile (JWT Bearer).
3. Data geospasial (poligon kecamatan & fasilitas pengelolaan sampah) dibatasi pada **wilayah Malang Raya** sesuai dataset yang sudah tersedia.
4. Transaksi pembayaran menggunakan **simulasi / Payment Gateway Sandbox** (Midtrans Sandbox atau status pembayaran manual) — bukan transaksi uang riil.

---

## 3. Strategi Memanfaatkan Web & Database yang Sudah Ada

Keunggulan besar dari rencanamu adalah **tidak perlu membangun ulang database dan dashboard admin dari nol**. Skema arsitekturnya adalah **Shared Backend & Single Database**:

```mermaid
flowchart TB
    subgraph Clients["Aplikasi Klien"]
        Web["Web Bekasin (Next.js Frontend)\nAdmin Panel + Web Storefront"]
        Android["Aplikasi Android Bekasin\nPembeli, Peta LBS, AI Chat, (Opsional: Seller)"]
    end

    subgraph Backend["Backend Bersama (Next.js API Routes / Vercel)"]
        AuthWeb["NextAuth Session Cookie\n(Untuk Web)"]
        AuthMob["JWT Bearer Auth Middleware\n(Untuk Android)"]
        API["REST API Routes\n/api/products, /api/orders, /api/mitra,\n/api/waste-facilities, /api/chat, dll."]
    end

    subgraph Data["Storage & Layanan Eksternal"]
        DB[("PostgreSQL (Neon)\nPrisma ORM")]
        Blob["Vercel Blob Storage\n(Upload Foto)"]
        AI["Groq AI API\n(Eco Helper)"]
        Maps["OpenRouteService / OSM\n(Rute & Peta)"]
    end

    Web --> AuthWeb --> API
    Android --> AuthMob --> API
    API --> DB
    API --> Blob
    API --> AI
    Android --> Maps
```

### Perubahan Wajib di Backend Web Agar Siap Dipakai Android
Backend Next.js saat ini **hanya memakai Cookie Session NextAuth** (`getAuthSession()`), yang sulit dan rapuh jika dipakai langsung oleh aplikasi Android native. Lakukan 4 langkah minimal ini di backend web:

1. **Buat Endpoint Auth Khusus Mobile (`/api/mobile/auth/login` & `/register`)**
   - Validasi email & password dengan `bcrypt` (pakai tabel `User` yang sama).
   - Kembalikan `accessToken` (JWT yang ditandatangani dengan `NEXTAUTH_SECRET`) dan data user (`id`, `name`, `email`, `role`).
2. **Buat Helper Auth Gabungan di `lib/auth.ts`**
   - Satu fungsi `getRequestUser(request)` yang mengecek:
     - Jika ada header `Authorization: Bearer <token>` → verifikasi JWT (dari Android).
     - Jika tidak ada → fallback ke `getAuthSession()` (dari Web).
   - Dengan cara ini, **API yang sama bisa langsung dipakai Web dan Android sekaligus** tanpa duplikasi endpoint!
3. **Perbaiki 5 Celah Kritis Hasil Audit Sebelum Sidang** (lihat [01-overview-dan-audit-bekasin.md](file:///f:/Projects%20Code/bekasin-main/docs/01-overview-dan-audit-bekasin.md#L121-L163)):
   - Hitung harga order di server (`POST /api/orders`) + perbaiki race condition stok.
   - Pasang guard `role === "ADMIN"` di 7 endpoint admin yang masih terbuka.
   - Tutup celah *account takeover* di `POST /api/auth/register`.
   - Perbaiki IDOR di `GET /api/orders/[orderId]`.
   - Ganti semua `new PrismaClient()` dengan singleton `lib/prisma.ts`.
4. **Optimasi Endpoint GIS untuk Mobile**
   - Jangan kirim `malang.json` (3.9 MB) mentah ke Android. Cukup kirim daftar marker (Toko, Mitra, Bank Sampah, TPA, TPST3R) beserta koordinat `latitude`/`longitude` dan hitung jarak dari GPS HP pengguna (rumus *Haversine*).

---

## 4. Pemilihan Teknologi Aplikasi Android

| Kriteria | Kotlin + Jetpack Compose (Native) | Flutter (Dart) | React Native (Expo + TypeScript) |
|---|---|---|---|
| **Kesesuaian dengan Kode Lama** | Bahasa baru (Kotlin) | Bahasa baru (Dart) | **Sangat cocok** (sama-sama TypeScript/React & Zustand) |
| **Performa & Akses Hardware (GPS, Kamera)** | Terbaik (Native 100%) | Sangat Baik | Baik (via Expo SDK) |
| **Library Peta Gratis (Tanpa Kartu Kredit)** | `osmdroid` / MapLibre | `flutter_map` (OSM) | `react-native-maps` / Leaflet WebView / MapLibre |
| **Nilai Jual di Sidang TA D3** | Sangat kuat jika kampus fokus Android Native | Sangat populer & UI cepat rapi | Cepat selesai jika sudah terbiasa Next.js/React |
| **Kurva Belajar** | Menengah–Tinggi | Menengah | Rendah (bagi developer web TS) |

**Rekomendasi Praktis:**
- Pilih **Kotlin (Jetpack Compose / XML)** jika dosen pembimbing mensyaratkan **Android Native** secara eksplisit. Gunakan `Retrofit` + `Gson/Kotlinx.Serialization` + `Coil` + `osmdroid` (OpenStreetMap, gratis tanpa billing Google Cloud).
- Pilih **Flutter** atau **React Native (Expo)** jika dosen mengizinkan *cross-platform* dengan output file `.apk` Android. Untuk kecepatan pengerjaan dari codebase Bekasin (TypeScript), **Expo (React Native)** atau **Flutter** adalah pilihan paling efisien.

---

## 5. Ruang Lingkup Fitur Aplikasi Android (MVP vs Tambahan)

Agar fokus dan realistis untuk dikerjakan sendiri (1 orang mahasiswa D3), bagi fitur menjadi **Core MVP (Wajib Jadi)** dan **Nilai Tambah (Pilih 1–2 saja)**:

### Core MVP (Wajib Selesai untuk Sidang)
1. **Autentikasi**: Login, Register, Logout, Profil Pengguna (simpan JWT di EncryptedSharedPreferences / SecureStore).
2. **Beranda & Eksplorasi Produk**: Banner promo, pencarian produk + filter kategori/kondisi/harga, detail produk (galeri foto, kondisi, cacat, info toko).
3. **Keranjang & Checkout**: Tambah ke keranjang, pilih alamat pengiriman (CRUD alamat), buat pesanan (`POST /api/orders`), dan pantau riwayat status pesanan (`/api/orders/me`).
4. **Wishlist & Ulasan**: Simpan produk favorit dan lihat/tulis ulasan produk.
5. **Peta Interaktif Circular Economy (LBS)**:
   - Deteksi lokasi GPS pengguna secara otomatis.
   - Tampilkan marker **Toko Barang Bekas**, **Mitra Reparasi**, **Bank Sampah**, **TPST3R**, dan **TPA** di sekitar pengguna.
   - Filter per kategori layer & tampilkan jarak terdekat (km).
   - Tombol **"Arahkan Rute"** (bisa buka rute di dalam peta atau *deep link* ke Google Maps).
6. **Direktori Mitra Reparasi**: Daftar mitra, detail layanan (`Service`), portofolio (`PartnerWork`), kebutuhan material (`MaterialNeed`), dan tombol hubungi langsung via WhatsApp/Telepon.
7. **Artikel Edukasi 3R**: Daftar artikel & halaman baca artikel dari database.

### Fitur Nilai Tambah (Pilih 1–2 yang Paling Menonjolkan Mobile)
- **Opsi A — Eco Helper AI Chat**: Integrasikan langsung endpoint `/api/chat` ke layar chat di Android.
- **Opsi B — Mode Penjual Ringkas (Mobile Upload)**: Penjual bisa langsung memotret barang bekas dari **kamera HP**, mengunggah ke `/api/upload` (Vercel Blob), dan mempublikasikan produk baru dari Android.
- **Opsi C — Kalkulator Eco-Impact**: Menampilkan ringkasan kontribusi pengguna (jumlah barang bekas yang diselamatkan + estimasi pengurangan limbah) di halaman Profil.

*(Catatan: **Admin Panel** dan **Dashboard Kompleks Mitra/Seller** tetap diakses lewat Web Bekasin. Ini justru menjadi nilai plus arsitektur: "Web untuk Back-Office/Admin & Seller, Android untuk Mobilitas Pengguna Akhir".)*

---

## 6. Pemetaan Endpoint API Web → Aplikasi Android

Sebagian besar API sudah tersedia di repo ini dan tinggal dipakai ulang:

| Modul Android | Endpoint Backend yang Sudah Ada | Penyesuaian yang Diperlukan |
|---|---|---|
| **Login / Register** | `/api/auth/register` (baru: `/api/mobile/auth/login`) | Tambah endpoint login JWT untuk mobile; tutup celah OAuth takeover |
| **Beranda (Banner)** | `GET /api/admin/banner?isActive=true` | Pisahkan GET publik dan proteksi POST/PUT/DELETE untuk ADMIN |
| **Katalog & Search** | `GET /api/products`, `/api/products/search`, `/api/search/suggestions` | Tambahkan pagination (`page`, `limit`) agar ringan di mobile |
| **Detail Produk & Toko** | `GET /api/products/[slug]`, `GET /api/stores/[id]` | Siap pakai |
| **Wishlist** | `GET/POST /api/wishlist`, `/api/profile/wishlist` | Dukung JWT Bearer di helper auth |
| **Alamat** | `GET/POST /api/profile/addresses`, `[addressId]` | Dukung JWT Bearer |
| **Checkout & Orders** | `POST /api/orders`, `GET /api/orders/me`, `GET /api/orders/[orderId]` | Hitung harga di server, perbaiki race condition & IDOR |
| **Peta & Fasilitas Sampah** | `GET /api/waste-facilities`, `GET /api/stores`, `GET /api/partners` | Siap pakai; hitung jarak di client Android dari GPS |
| **Mitra & Layanan** | `GET /api/mitra`, `GET /api/mitra/[id]` | Siap pakai |
| **Artikel 3R** | `GET /api/articles` | Siap pakai |
| **AI Eco Helper** | `POST /api/chat` | Perbarui model Groq & format response agar mudah dibaca di Android |
| **Upload Foto (Jika ada Mode Seller)** | `POST /api/upload` | Dukung JWT Bearer & hapus izin `image/svg+xml` |

---

## 7. Rencana Pengerjaan (Timeline 14 Minggu)

| Minggu | Fase | Output Konkret |
|---|---|---|
| **1 – 2** | Analisis & Perancangan | Bab 1–3 Proposal, Use Case Diagram, Activity Diagram, Wireframe/Mockup UI Android (Figma), kontrak API |
| **3 – 4** | Pembenahan Backend Web | Perbaikan 5 bug/security kritis hasil audit, penambahan JWT Bearer Auth untuk mobile, deploy backend stabil ke Vercel |
| **5 – 6** | Fondasi Android & Auth | Setup proyek Android, arsitektur MVVM/Clean, Networking (API Client + Token Storage), layar Splash, Login, Register, Profil |
| **7 – 8** | Modul Marketplace Inti | Beranda, Pencarian & Filter, Detail Produk, Keranjang, Alamat, Checkout & Riwayat Pesanan |
| **9 – 10** | Modul LBS (Peta) & Mitra | Integrasi Peta + GPS, marker Toko/Mitra/Bank Sampah/TPA, filter layer, jarak terdekat, navigasi rute, Detail Mitra |
| **11** | Modul Edukasi & Fitur Tambahan | Halaman Artikel 3R + 1 fitur nilai tambah (AI Eco Helper atau Upload Produk via Kamera) |
| **12** | Pengujian Sistem | Black-Box Testing (semua skenario), Uji Integrasi Web ↔ Android, Usability Testing (SUS / kuesioner 15–30 responden) |
| **13 – 14** | Penyusunan Laporan & Sidang | Finalisasi Bab 4 (Implementasi & Pengujian) & Bab 5 (Kesimpulan), pembuatan video demo, persiapan presentasi sidang |

---

## 8. Strategi Pengujian untuk Bab 4 Laporan TA

Agar laporan TA D3 terlihat matang dan meyakinkan di depan dosen penguji, siapkan **3 jenis pengujian**:

1. **Black-Box Testing (Fungsionalitas)**: Tabel skenario uji untuk setiap fitur utama (Login valid/invalid, Checkout stok cukup/habis, Filter Peta, GPS aktif/nonaktif, AI Chat) dengan status *Pass/Fail*.
2. **Pengujian Sinkronisasi Cross-Platform (Web ↔ Android)**: Buktikan secara langsung bahwa produk yang ditambah di Web langsung muncul di Android, pesanan yang dibuat di Android langsung masuk ke Dashboard Seller Web, dan persetujuan Admin di Web langsung aktif di Android.
3. **Pengujian Usability (SUS — System Usability Scale)**: Bagikan APK ke minimal 15–20 responden (mahasiswa/masyarakat sekitar) untuk mencoba alur belanja & cari Bank Sampah terdekat, lalu hitung skor SUS (target skor > 70 kategori *Good*).
