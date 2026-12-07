// app/article/[slug]/page.tsx

import Image from "next/image";
import Link from "next/link";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Bookmark, Share2, ImageOff } from "lucide-react";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

import ArticleSection from "@/app/components/article/ArticleSection";

interface ArticleDetail {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  content: string;
  mainImageUrl?: string | null;
  mainImageAlt?: string | null;
  mainImageCaption?: string | null;
  publishedAt: Date | null;
  createdAt: Date;
  category?: { id?: string; name: string; slug: string } | null;
  location?: string | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  authorName?: string | null;
  authorImageUrl?: string | null;
  relatedArticles?: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt?: string | null;
    mainImageUrl?: string | null;
    publishedAt: Date | null;
    category?: { name: string; slug: string } | null;
    location?: string;
  }>;
  views?: number;
}

// Tambahkan fungsi helper untuk membersihkan konten
const cleanArticleContent = (content: string, title: string): string => {
  let cleanedContent = content;

  // Escape special regex characters in title
  const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // 1. Hapus semua h1 tag yang mengandung judul (case insensitive)
  cleanedContent = cleanedContent.replace(
    new RegExp(`<h1[^>]*>\\s*${escapedTitle}\\s*</h1>`, "gi"),
    ""
  );

  // 2. Hapus h1 tag yang mengandung judul dengan variasi whitespace
  cleanedContent = cleanedContent.replace(
    new RegExp(`<h1[^>]*>[\\s\\n]*${escapedTitle}[\\s\\n]*</h1>`, "gi"),
    ""
  );

  // 3. Hapus semua h1 tag di awal konten (sampai menemukan tag lain)
  cleanedContent = cleanedContent.replace(/^(\s*<h1[^>]*>.*?<\/h1>\s*)+/gi, "");

  // 4. Hapus h1 tag kosong
  cleanedContent = cleanedContent.replace(/<h1[^>]*>\s*<\/h1>/gi, "");

  // 5. Hapus paragraph yang hanya berisi judul
  cleanedContent = cleanedContent.replace(
    new RegExp(`<p[^>]*>\\s*${escapedTitle}\\s*</p>`, "gi"),
    ""
  );

  // 6. Hapus div yang hanya berisi judul
  cleanedContent = cleanedContent.replace(
    new RegExp(`<div[^>]*>\\s*${escapedTitle}\\s*</div>`, "gi"),
    ""
  );

  // 7. Hapus teks judul yang berdiri sendiri di awal (tanpa tag)
  cleanedContent = cleanedContent.replace(
    new RegExp(`^\\s*${escapedTitle}\\s*`, "gi"),
    ""
  );

  // 8. Trim whitespace dan newlines
  cleanedContent = cleanedContent.trim();

  return cleanedContent;
};

const formatDate = (dateInput: Date | null): string => {
  if (!dateInput) return "Tanggal tidak tersedia";
  try {
    return new Date(dateInput).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch (error) {
    console.error("Error formatting date:", error);
    return "Tanggal tidak valid";
  }
};

async function getArticleBySlug(slug: string): Promise<ArticleDetail | null> {
  const articleData = await prisma.article.findUnique({
    where: { slug, status: "PUBLISHED" },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      content: true,
      mainImageUrl: true,
      mainImageAlt: true,
      mainImageCaption: true,
      publishedAt: true,
      createdAt: true,
      location: true,
      sourceName: true,
      sourceUrl: true,
      authorName: true,
      authorImageUrl: true,
      views: true,
      categoryId: true,
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });

  if (!articleData) return null;

  let relatedArticlesData: ArticleDetail["relatedArticles"] = [];
  if (articleData.categoryId) {
    console.log(
      "Mencari related articles dengan categoryId:",
      articleData.categoryId
    );
    const relatedFromDb = await prisma.article.findMany({
      where: {
        categoryId: articleData.categoryId,
        status: "PUBLISHED",
        NOT: { id: articleData.id },
      },
      orderBy: { publishedAt: "desc" },
      take: 6,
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

    relatedArticlesData = relatedFromDb.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt ?? undefined,
      mainImageUrl: r.mainImageUrl ?? undefined,
      publishedAt: r.publishedAt,
      location: r.location ?? undefined,
      category: r.category
        ? { name: r.category.name, slug: r.category.slug }
        : undefined,
    }));
  } else {
    console.log("Tidak ada categoryId, related articles tidak dicari.");
  }

  const populatedArticle: ArticleDetail = {
    id: articleData.id,
    slug: articleData.slug,
    title: articleData.title,
    excerpt: articleData.excerpt,
    content: articleData.content,
    mainImageUrl: articleData.mainImageUrl,
    mainImageAlt: articleData.mainImageAlt || articleData.title,
    mainImageCaption: articleData.mainImageCaption,
    publishedAt: articleData.publishedAt,
    createdAt: articleData.createdAt,
    location: articleData.location,
    sourceName: articleData.sourceName,
    sourceUrl: articleData.sourceUrl,
    authorName: articleData.authorName,
    authorImageUrl: articleData.authorImageUrl,
    views: articleData.views,
    category: articleData.category
      ? { name: articleData.category.name, slug: articleData.category.slug }
      : null,
    relatedArticles: relatedArticlesData,
  };

  console.log(
    "Final populatedArticle.relatedArticles:",
    populatedArticle.relatedArticles
  );

  return populatedArticle;
}

interface ArticlePageProps {
  params: { slug: string };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="flex flex-col items-center w-full bg-gray-50 pt-6 md:pt-8 pb-12">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .article-content .ql-indent-1 { padding-left: 2.5em; }
          .article-content .ql-indent-2 { padding-left: 5em; }
          .article-content .ql-indent-3 { padding-left: 7.5em; }
          .article-content .ql-indent-4 { padding-left: 10em; }
          .article-content .ql-indent-5 { padding-left: 12.5em; }
          .article-content .ql-align-center { text-align: center !important; }
          .article-content .ql-align-right { text-align: right !important; }
          .article-content .ql-align-justify { text-align: justify !important; }
        `,
        }}
      />
      {/* Header Section */}
      <div className="w-full max-w-3xl bg-white px-5 md:px-10 pt-6 md:pt-8 pb-4 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start gap-5 pb-4 border-b border-gray-200">
          <div className="flex-1 max-w-full">
            {article.category && (
              <Link
                href={`/category/${article.category.slug}`}
                className="text-[11px] font-bold text-red-600 hover:text-red-700 uppercase tracking-widest mb-2.5 inline-block border-b border-red-100 pb-0.5"
              >
                {article.category.name}
              </Link>
            )}
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-3 font-serif">
              {article.title}
            </h1>

            {/* Meta Information */}
            <div className="space-y-0.5 text-xs sm:text-sm text-gray-600">
              {article.authorName && (
                <p className="font-semibold text-gray-900">
                  {article.authorName}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                {article.publishedAt && (
                  <time className="font-medium text-gray-700">
                    {formatDate(article.publishedAt)}
                  </time>
                )}
                {article.location && (
                  <span className="flex items-center gap-2">
                    <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                    {article.location}
                  </span>
                )}
                {article.views !== undefined && (
                  <span className="flex items-center gap-2">
                    <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                    {article.views.toLocaleString("id-ID")} pembaca
                  </span>
                )}
              </div>
              {article.createdAt && (
                <p className="text-xs text-gray-500">
                  Diunggah pada {formatDate(article.createdAt)}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 pt-1 md:pt-0 shrink-0">
            <button
              type="button"
              className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-gray-900 px-3.5 py-2 rounded-md border border-gray-300 hover:bg-gray-50 text-sm font-medium transition-colors"
            >
              <Share2 size={15} />
              <span>Bagikan</span>
            </button>
            <button
              type="button"
              className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-gray-900 px-3.5 py-2 rounded-md border border-gray-300 hover:bg-gray-50 text-sm font-medium transition-colors"
            >
              <Bookmark size={15} />
              <span>Simpan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Image */}
      {article.mainImageUrl && (
        <div className="w-full max-w-3xl mx-auto bg-white px-5 md:px-10 pb-2 shadow-sm">
          <div className="w-full aspect-video md:aspect-[16/9] relative overflow-hidden rounded-lg">
            <Image
              src={article.mainImageUrl}
              alt={""}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 90vw, 1200px"
            />
          </div>
          {article.mainImageCaption && (
            <p className="pt-2.5 text-xs text-gray-500 italic text-center leading-relaxed">
              {article.mainImageCaption}
            </p>
          )}
        </div>
      )}

      {/* Article Content */}
      <div className="w-full max-w-3xl bg-white shadow-sm mb-12">
        <article className="px-5 md:px-10 pt-5 md:pt-6 pb-10 md:pb-12">
          <div
            className="prose prose-base max-w-none article-content
                       prose-headings:font-serif prose-headings:font-bold prose-headings:text-gray-900 prose-headings:mb-4 prose-headings:mt-8
                       prose-h1:text-2xl prose-h1:mb-5 prose-h1:mt-0
                       prose-h2:text-xl prose-h2:mb-4 prose-h2:mt-9
                       prose-h3:text-lg prose-h3:mb-3 prose-h3:mt-8
                       prose-p:text-gray-800 prose-p:leading-[1.8] prose-p:mb-5 prose-p:text-justify prose-p:text-[15px]
                       prose-a:text-red-600 prose-a:no-underline hover:prose-a:text-red-700 hover:prose-a:underline prose-a:font-medium
                       prose-strong:text-gray-900 prose-strong:font-semibold
                       prose-em:text-gray-700 prose-em:italic
                       prose-blockquote:border-l-4 prose-blockquote:border-red-200 prose-blockquote:pl-6 prose-blockquote:py-3 prose-blockquote:my-8 prose-blockquote:bg-gray-50 prose-blockquote:italic prose-blockquote:text-gray-700
                       prose-ul:mb-7 prose-ul:mt-6 prose-ol:mb-7 prose-ol:mt-6
                       prose-li:mb-3 prose-li:text-gray-800 prose-li:leading-[1.85]
                       prose-img:rounded-lg prose-img:shadow-md prose-img:mx-auto prose-img:my-10
                       prose-code:bg-gray-100 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm
                       prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:rounded-lg prose-pre:p-5 prose-pre:overflow-x-auto prose-pre:my-8
                       prose-hr:border-gray-300 prose-hr:my-14"
            style={{
              textAlign: "justify",
              textJustify: "inter-word",
              lineHeight: "1.85",
              hyphens: "auto",
              wordSpacing: "0.05em",
            }}
            dangerouslySetInnerHTML={{
              __html: cleanArticleContent(article.content, article.title),
            }}
          />

          {(article.sourceName || article.sourceUrl) && (
            <div className="mt-10 pt-5 border-t border-gray-200 text-sm text-gray-600 flex flex-wrap items-center gap-2">
              <span className="font-semibold text-gray-800">
                Sumber / Referensi:
              </span>
              {article.sourceUrl ? (
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-700 hover:text-teal-800 underline break-all"
                >
                  {article.sourceName || article.sourceUrl}
                </a>
              ) : (
                <span>{article.sourceName}</span>
              )}
            </div>
          )}
        </article>
      </div>

      {/* Related Articles */}
      {article.relatedArticles && article.relatedArticles.length > 0 && (
        <div className="w-full max-w-3xl mt-2 px-5 md:px-0">
          <h1 className="mb-4 pb-2 font-bold text-xl border-b-2 border-gray-300">
            Artikel terkait
          </h1>
          <ArticleSection
            title="Artikel Terkait"
            // @ts-expect-error // Hapus jika tipe articles di ArticleSection sudah cocok
            articles={article.relatedArticles}
          />
        </div>
      )}
    </div>
  );
}

export async function generateStaticParams() {
  try {
    const articles = await prisma.article.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true },
      take: 100,
    });
    return articles.map((article) => ({
      slug: article.slug,
    }));
  } catch (error) {
    console.error("Error in generateStaticParams:", error);
    return [];
  }
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { slug } = params;
  try {
    const article = await getArticleBySlug(slug);

    if (!article) {
      return {
        title: "Artikel Tidak Ditemukan",
        description: "Maaf, artikel yang Anda cari tidak tersedia.",
      };
    }

    const description = (
      article.excerpt || article.content.replace(/<[^>]+>/g, "")
    ).substring(0, 160);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const articleUrl = `${siteUrl}/article/${article.slug}`;
    const imageUrl = article.mainImageUrl
      ? new URL(article.mainImageUrl, siteUrl).toString()
      : undefined;

    return {
      title: article.title,
      description: description,
      alternates: {
        canonical: articleUrl,
      },
      openGraph: {
        title: article.title,
        description: description,
        url: articleUrl,
        siteName: "BekasinAja",
        images: imageUrl
          ? [{ url: imageUrl, width: 1200, height: 630, alt: article.title }]
          : [],
        locale: "id_ID",
        type: "article",
        publishedTime: article.publishedAt?.toISOString(),
        authors: article.authorName ? [article.authorName] : [],
      },
      twitter: {
        card: "summary_large_image",
        title: article.title,
        description: description,
        images: imageUrl ? [imageUrl] : [],
      },
    };
  } catch (error) {
    console.error("Error in generateMetadata:", error);
    return {
      title: "Error Memuat Artikel",
      description: "Terjadi kesalahan saat memuat metadata artikel.",
    };
  }
}
