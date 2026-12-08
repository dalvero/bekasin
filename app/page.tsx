import ClientLeafletMap from "./client-maps";
import ArticleSection from "./components/article/ArticleSection";
import Products from "./components/products/ProductGrid";
import SearchBar from "./components/searchbar/SearchBar";
import Banner from "./components/banner/Banner";
import prisma from "@/lib/prisma";
import { Suspense } from "react";
import Image from "next/image";

export const revalidate = 60;

async function getPublishedArticles() {
  const articlesFromDb = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
    },
    orderBy: {
      publishedAt: "desc",
    },
    take: 7,
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      mainImageUrl: true,
      publishedAt: true,
      location: true,
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });
  return articlesFromDb
    .filter((article) => article.publishedAt !== null)
    .map((article) => ({
      ...article,
      publishedAt: article.publishedAt as Date,
      location: article.location ?? undefined,
      category: article.category ?? undefined,
    }));
}

export default async function Home() {
  const articlesData = await getPublishedArticles();
  return (
    <main className="w-full max-w-[960px] mx-auto mt-3 px-4 sm:px-6">
      <div className="flex justify-center items-center mb-4">
        <Banner />
      </div>
      <div className="flex justify-center items-center my-4">
        <Suspense
          fallback={
            <div className="h-12 w-full max-w-md animate-pulse bg-gray-200 rounded-md">
              Memuat Search...
            </div>
          }
        >
          {" "}
          <SearchBar />
        </Suspense>
      </div>
      <div className="flex justify-center items-center my-4">
        <Products />
      </div>
      <div className="mt-4 w-full rounded-lg overflow-hidden">
        <ClientLeafletMap />
      </div>
      {/* Container utama */}
      <div className="mt-4">
        {/* Bagian Header - di atas */}
        <div className="w-full mb-2 flex justify-center items-center px-2 md:px-0">
          <div className="w-full max-w-6xl h-auto md:h-50 flex flex-col md:flex-row items-center rounded-lg py-6 md:py-0 md:px-8">
            <div className="flex-1 md:ml-12 space-y-3 md:space-y-1 text-center md:text-left order-2 md:order-1">
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">
                Artikel Terbaru di{" "}
                <span className="text-teal-600">Bekasin</span>
              </h1>
              <p className="text-sm md:text-[14px] text-gray-600 leading-relaxed px-4 md:px-0">
                Temukan inspirasi dan solusi inovatif dalam mengelola sampah.
                Pelajari praktik 3R (Reduce, Reuse, Recycle), cara-cara kreatif
                mengolah limbah, dan berita terkini seputar lingkungan yang
                berkelanjutan.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-1.5 pt-1 text-xs sm:text-sm text-gray-500">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Edukasi 3R
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                  Inovasi Pengolahan Sampah
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  Wawasan Lingkungan
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-teal-500 rounded-full mr-2"></div>
                  Tips Barang Bekas
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 order-1 md:order-2 mb-4 md:mb-0">
              <Image
                src="/images/article.gif"
                alt="Bekasin Interactive Map"
                width={210}
                height={246}
                className="object-contain w-32 h-auto md:w-46"
                priority
              />
            </div>
          </div>
        </div>

        {/* Bagian Artikel - di bawah */}
        <div className="w-full flex justify-center">
          <ArticleSection articles={articlesData} title={""} />
        </div>
      </div>
    </main>
  );
}
