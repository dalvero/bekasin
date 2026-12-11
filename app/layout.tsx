import Footer from "@/app/components/footer/Footer";
import Navbar from "@/app/components/navbar/Navbar";
import ChatbotWrapper from "@/app/components/ChatbotWrapper";
import { NavigationProgress } from "@/app/components/NavigationProgress";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { AuthProvider } from "./providers";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bekasin",
  description: "Bekasin - Aplikasi Bank Sampah Digital",
  icons: [
    {
      rel: "icon",
      type: "image/x-icon",
      url: "/favicon.ico",
    },
    {
      rel: "shortcut icon",
      type: "image/x-icon",
      url: "/favicon.ico",
    },
    {
      rel: "apple-touch-icon",
      url: "/favicon.ico",
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/x-icon" href="/img/bekasin.ico?v=1" />
        <link
          rel="shortcut icon"
          type="image/x-icon"
          href="/img/bekasin.ico?v=1"
        />
      </head>
      <body
        suppressHydrationWarning={true}
        className={inter.className}
        style={{ fontFamily: "mona-sans, sans-serif" }}
      >
        <AuthProvider>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <Navbar />
          <div className="flex items-center justify-center bg-white">
            {children}
            <Toaster
              position="top-center"
              reverseOrder={false}
              gutter={8}
              toastOptions={{
                duration: 2000,
                style: {
                  minWidth: "700px",
                },
              }}
            />
            <ChatbotWrapper />
          </div>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
