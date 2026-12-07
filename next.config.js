// next.config.js

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true, // atau konfigurasi lain yang sudah ada
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/a/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Jika kamu masih menggunakan `domains` (cara lama, remotePatterns lebih direkomendasikan):
    // domains: ['lh3.googleusercontent.com', 'via.placeholder.com'],
  },
  compiler: {
    removeConsole: {
      exclude: ["error"], // biarkan console.error tetap ada
    },
  },
  // ... konfigurasi lain yang mungkin sudah kamu punya
};

module.exports = nextConfig;
