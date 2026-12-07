// app/api/articles/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma, ArticleStatus } from "@prisma/client";

export interface ApiArticleItem {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  mainImageUrl?: string | null;
  publishedAt: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  authorName: string;
  authorImageUrl?: string | null;
  location?: string | null;
  tags?: { name: string; slug: string }[];
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "20", 10);
  const categorySlug = searchParams.get("categorySlug");
  const tagSlug = searchParams.get("tagSlug");
  const featuredCount = parseInt(searchParams.get("featuredCount") || "0", 10);

  try {
    const whereCondition: Prisma.ArticleWhereInput = {
      status: ArticleStatus.PUBLISHED,
      publishedAt: {
        lte: new Date(),
      },
    };

    if (categorySlug && categorySlug !== "all") {
      whereCondition.category = {
        slug: categorySlug,
      };
    }

    if (tagSlug) {
      whereCondition.tags = {
        some: {
          slug: tagSlug,
        },
      };
    }

    // eslint-disable-next-line prefer-const
    let orderBy: Prisma.ArticleOrderByWithRelationInput = {
      publishedAt: "desc",
    };
    // eslint-disable-next-line prefer-const
    let takeAmount = limit;

    if (featuredCount > 0) {
      const featuredArticlesData = await prisma.article.findMany({
        where: {
          status: ArticleStatus.PUBLISHED,
          publishedAt: { lte: new Date() },
        },
        orderBy: { publishedAt: "desc" },
        take: featuredCount,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          mainImageUrl: true,
          publishedAt: true,
          category: { select: { id: true, name: true, slug: true } },
          authorName: true,
          authorImageUrl: true,
          location: true,
          tags: { select: { name: true, slug: true } },
        },
      });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const transformedFeatured: ApiArticleItem[] = featuredArticlesData.map(
        (article) => ({
          id: article.id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          mainImageUrl: article.mainImageUrl,
          publishedAt: article.publishedAt!.toISOString(),
          category: article.category,
          authorName: article.authorName,
          authorImageUrl: article.authorImageUrl,
          location: article.location,
          tags: article.tags,
        })
      );
    }

    const articles = await prisma.article.findMany({
      where: whereCondition,
      orderBy: orderBy,
      take: takeAmount,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        mainImageUrl: true,
        publishedAt: true,
        authorName: true,
        authorImageUrl: true,
        location: true,
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        tags: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });

    const transformedArticles: ApiArticleItem[] = articles.map((article) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      mainImageUrl: article.mainImageUrl,
      publishedAt: article.publishedAt
        ? article.publishedAt.toISOString()
        : new Date().toISOString(),
      category: article.category,
      authorName: article.authorName,
      authorImageUrl: article.authorImageUrl,
      location: article.location,
      tags: article.tags,
    }));

    return NextResponse.json(transformedArticles);
  } catch (error) {
    console.error("Error fetching articles API:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data artikel." },
      { status: 500 }
    );
  }
}
