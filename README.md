# Bekasin ♻️✨ - Temukan Harta Karun, Beri Kehidupan Kedua!

[![Lisensi](https://img.shields.io/badge/lisensi-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-14.x-black.svg?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.x-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748.svg?logo=prisma)](https://www.prisma.io/)
[![Vercel](https://img.shields.io/badge/Deploy%20ke-Vercel-black.svg?logo=vercel)](https://vercel.com/)

Selamat datang di **Bekasin**, sebuah platform e-commerce modern yang didedikasikan untuk jual beli barang bekas berkualitas! Kami percaya setiap barang memiliki cerita dan layak mendapatkan kesempatan kedua. Di sini, kamu bisa menemukan item unik, langka, atau sekadar barang kebutuhan dengan harga yang lebih bersahabat, sekaligus berkontribusi pada gaya hidup yang lebih berkelanjutan. 🌍💚

**Bekasin bukan sekadar marketplace, tapi sebuah gerakan!** Kami menghubungkan para pengepul dengan pembeli yang ingin memberikan kehidupan baru bagi barang-barang mereka.

## 🚀 Sekilas Tentang Bekasin

- **Platform Jual Beli Intuitif**: Antarmuka yang bersih, modern, dan mudah digunakan baik untuk pembeli maupun penjual.
- **Fokus Barang Bekas Berkualitas**: Kami mendorong transparansi kondisi barang dan kejujuran dari para penjual.
- **Komunitas Peduli**: Tempat berkumpulnya individu yang menghargai nilai barang, keberlanjutan, dan smart shopping.
- **Fitur Lengkap**: Dari pencarian produk, detail produk yang informatif, hingga dashboard penjual yang powerful.

## ✨ Fitur Unggulan (Yang Sudah & Akan Ada)

Kami sedang dalam perjalanan seru membangun Bekasin! Berikut adalah fitur-fitur yang menjadi fokus kami:

### Untuk Pembeli:

- 🔍 **Pencarian Canggih**: Temukan barang idaman dengan mudah (filter & sortir akan terus disempurnakan!).
- 🛍️ **Keranjang Belanja**: Simpan barang incaranmu sebelum checkout.
- ❤️ **Wishlist**: Tandai produk favoritmu untuk nanti.
- 🗺️ **Integrasi Peta (Leaflet)**: Visualisasikan lokasi produk atau meetup point (fitur masa depan/opsional).
- 💬 **Interaksi Langsung (Rencana)**: Fitur chat dengan penjual.
- ⭐ **Ulasan & Rating**: Berikan dan lihat ulasan untuk produk dan penjual.

### Untuk Penjual (Seller Dashboard - `/mystore`):

- 📊 **Dashboard Overview**: Pantau performa toko dengan statistik kunci.
- 📦 **Manajemen Produk (Listings)**: Tambah, edit, hapus, dan atur status publikasi produk dengan mudah.
  - 🖼️ **Upload Gambar Fleksibel**: Unggah banyak gambar produk via Vercel Blob.
- 🛒 **Manajemen Pesanan**: Lihat pesanan masuk, update status (proses, kirim), dan masukkan nomor resi.
- ⚙️ **Pengaturan Toko**: Personalisasi profil toko (nama, deskripsi, logo, banner, lokasi).
- 💰 **Pendapatan & Payout (Rencana)**: Lacak pendapatan dan ajukan pencairan dana.
- 📈 **Analitik Toko (Rencana)**: Pahami performa penjualan dan produk terlaris.
- 🌟 **Manajemen Ulasan Diterima (Rencana)**: Tanggapi ulasan dari pembeli.

### Fitur Umum & Teknologi:

- 🔒 **Autentikasi Aman**: Login dengan Google via NextAuth.js.
- 👤 **Profil Pengguna**: Kelola informasi akun, alamat, dan riwayat aktivitas.
- 📱 **Desain Responsif**: Tampilan optimal di berbagai perangkat.
- 🤖 **Chatbot Interaktif (Rencana Besar!)**: Bantuan instan dan pengalaman pengguna yang lebih engaging.

## 🛠️ Teknologi yang Digunakan

Bekasin dibangun dengan tumpukan teknologi modern dan handal:

- **Framework**: [Next.js](https://nextjs.org/) (App Router) - Untuk performa, SEO, dan pengalaman developer yang luar biasa.
- **Bahasa**: [TypeScript](https://www.typescriptlang.org/) - Untuk kode yang lebih aman dan scalable.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) - Untuk desain UI yang cepat dan kustomisasi tinggi.
- **Database ORM**: [Prisma](https://www.prisma.io/) - Interaksi database yang aman dan intuitif.
- **Database**: PostgreSQL (atau database lain yang didukung Prisma).
- **Autentikasi**: [NextAuth.js](https://next-auth.js.org/) - Solusi autentikasi lengkap.
- **State Management (Frontend)**: [Zustand](https://zustand-demo.pmnd.rs/) (Contoh untuk keranjang).
- **Animasi**: [Framer Motion](https://www.framer.com/motion/) (Untuk efek UI yang lebih hidup).
- **Penyimpanan File (Gambar)**: [Vercel Blob](https://vercel.com/storage/blob) - Terintegrasi dengan baik.
- **Deployment**: [Vercel](https://vercel.com/) - Platform hosting yang optimal untuk Next.js.

## 🚀 Memulai (Untuk Developer)

Tertarik untuk berkontribusi atau menjalankan project ini secara lokal?

1.  **Clone Repository**:

    ```bash
    git clone <URL_REPOSITORY_ANDA>
    cd bekasin
    ```

2.  **Install Dependencies**:

    ```bash
    npm install
    # atau
    yarn install
    ```

3.  **Setup Environment Variables**:

    - Buat file `.env.local` di root project.
    - Isi dengan variabel yang dibutuhkan (lihat `.env.example` jika ada, atau daftar di bawah):

      ```env
      DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"

      NEXTAUTH_URL=http://localhost:3000
      NEXTAUTH_SECRET="YOUR_NEXTAUTH_SECRET_HERE" # Generate string acak yang kuat

      GOOGLE_CLIENT_ID="YOUR_GOOGLE_CLIENT_ID"
      GOOGLE_CLIENT_SECRET="YOUR_GOOGLE_CLIENT_SECRET"

      # Variabel untuk Vercel Blob (otomatis terisi saat deploy di Vercel jika store dibuat di project yg sama)
      # Untuk lokal, copy dari Vercel Dashboard:
      BLOB_READ_WRITE_TOKEN="vercel_blob_rw_xxxxxxxxxx"
      ```

    - Pastikan URL callback OAuth Google di Google Cloud Console sudah menyertakan `http://localhost:3000/api/auth/callback/google` untuk development.

4.  **Setup Database & Migrasi Prisma**:

    - Pastikan PostgreSQL server berjalan.
    - Jalankan migrasi untuk membuat tabel di database:
      ```bash
      npx prisma migrate dev --name init
      # atau jika sudah ada migrasi sebelumnya, cukup `npx prisma migrate deploy` (untuk production)
      # tapi `migrate dev` lebih aman untuk development
      ```
    - Generate Prisma Client:
      ```bash
      npx prisma generate
      ```
    - (Opsional) Seed database dengan data awal jika ada script seed:
      ```bash
      # npx prisma db seed
      ```

5.  **Jalankan Development Server**:
    ```bash
    npm run dev
    # atau
    yarn dev
    ```
    Buka [http://localhost:3000](http://localhost:3000) di browser kamu.

## 🤝 Berkontribusi

Kami sangat terbuka untuk kontribusi! Jika kamu menemukan bug, punya ide fitur, atau ingin membantu mengembangkan Bekasin, jangan ragu untuk:

- Membuat **Issue**.
- Mengajukan **Pull Request**.

Mari bersama-sama membangun platform barang bekas terbaik!

---

Terima kasih sudah mampir dan melihat project Bekasin! Jangan lupa kasih ⭐ jika kamu suka ya! 😊
