export const tourSteps = [
  {
    target: "body",
    content:
      'Selamat datang di Peta Interaktif! Klik "Next" untuk melihat panduan singkat fitur-fitur yang tersedia.',
    placement: "center" as const,
    title: "Selamat Datang di Peta Interaktif!",
    disableBeacon: true,
  },
  {
    target: "#fitur-pencarian",
    content:
      "Gunakan kotak pencarian ini untuk dengan mudah menemukan lokasi spesifik, alamat, atau nama tempat di seluruh area Malang Raya.",
    placement: "bottom" as const,
    title: "1. Pencarian Lokasi Cepat",
    disableBeacon: true,
    spotlightClicks: false,
  },
  {
    target: "#fitur-kontrol-layer",
    content:
      "Aktifkan berbagai layer informasi di sini! Anda bisa menampilkan lokasi Bank Sampah, Tempat Pembuangan Akhir (TPA), TPST 3R, dan lembaga terkait lainnya.",
    placement: "bottom" as const,
    title: "2. Informasi Fasilitas Pengelolaan Sampah",
    disableBeacon: true,
    spotlightClicks: false,
  },
  {
    target: "#tombol-tampilkan-toko",
    content:
      "Ingin menemukan UMKM atau toko-toko menarik di sekitar? Klik tombol ini untuk menampilkan lokasinya di peta.",
    placement: "bottom" as const,
    title: "3. Temukan Toko UMKM",
    disableBeacon: true,
    spotlightClicks: false,
  },
  {
    target: "#tombol-tampilkan-mitra",
    content:
      "Temukan juga mitra pengrajin, penyedia jasa daur ulang, atau kolaborator potensial dengan mengaktifkan layer ini.",
    placement: "bottom" as const,
    title: "4. Jelajahi Mitra & Pengrajin",
    disableBeacon: true,
    spotlightClicks: false,
  },
  {
    target: "#fitur-cari-lokasi",
    content:
      "Gunakan tombol ini untuk menemukan lokasi Anda saat ini di peta dan mendapatkan navigasi yang lebih akurat.",
    placement: "bottom" as const,
    title: "5. Temukan Lokasi Saya",
    disableBeacon: true,
    spotlightClicks: false,
  },
  {
    target: "#map",
    content:
      "Ini adalah area peta utama. Anda bisa berinteraksi dengan menggeser, zoom, dan mengklik pada batas wilayah kecamatan untuk melihat informasi singkatnya.",
    placement: "top" as const,
    title: "6. Eksplorasi Peta Interaktif",
    disableBeacon: true,
    spotlightClicks: false,
  },
  {
    target: "#legenda-kecamatan",
    content:
      "Perhatikan legenda ini. Setiap warna merepresentasikan batas wilayah kecamatan yang berbeda di peta, memudahkan Anda mengidentifikasi area.",
    placement: "left" as const,
    title: "7. Legenda Warna Kecamatan",
    disableBeacon: true,
    spotlightClicks: false,
  },
  {
    target: "body",
    content:
      "Panduan singkat selesai! Sekarang Anda siap menjelajahi semua fitur dan informasi di Peta Interaktif Malang Raya. Selamat mencoba!",
    placement: "center" as const,
    title: "Selamat Menjelajah!",
    locale: { last: "Selesai Tur" },
    disableBeacon: true,
  },
];
