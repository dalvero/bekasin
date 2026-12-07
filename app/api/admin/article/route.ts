// app/api/admin/article/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export async function GET() {
  try {
    const session = await getAuthSession();

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized: Access denied." },
        { status: 401 }
      );
    }

    const articles = await prisma.article.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        category: true,
        tags: true,
      },
    });

    return NextResponse.json({ articles });
  } catch (error) {
    console.error("Error fetching articles:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized: Access denied." },
        { status: 401 }
      );
    }

    const {
      title,
      content,
      excerpt,
      image,
      mainImageCaption,
      authorName,
      location,
      publishedAt,
      sourceName,
      sourceUrl,
      tags,
      categoryId,
      status,
    } = await request.json();

    if (!title?.trim()) {
      return NextResponse.json(
        { error: "Judul artikel wajib diisi." },
        { status: 400 }
      );
    }

    const cleanSourceUrl = sourceUrl?.trim() || null;
    if (cleanSourceUrl && !/^https?:\/\//i.test(cleanSourceUrl)) {
      return NextResponse.json(
        { error: "URL sumber harus diawali http:// atau https://" },
        { status: 400 }
      );
    }

    const cleanTags: string[] = Array.isArray(tags)
      ? Array.from(
          new Set(
            tags
              .map((t: unknown) => (typeof t === "string" ? t.trim() : ""))
              .filter(Boolean)
          )
        )
      : [];

    const parsedPublishedAt = publishedAt
      ? new Date(publishedAt)
      : status === "PUBLISHED"
        ? new Date()
        : null;

    const baseSlug = toSlug(title);
    const existingSlug = await prisma.article.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const article = await prisma.article.create({
      data: {
        title: title.trim(),
        content: content || "",
        excerpt: excerpt?.trim() || null,
        slug,
        mainImageUrl: image || null,
        mainImageCaption: mainImageCaption?.trim() || null,
        status: status || "DRAFT",
        publishedAt:
          parsedPublishedAt && !Number.isNaN(parsedPublishedAt.getTime())
            ? parsedPublishedAt
            : null,
        authorName: authorName?.trim() || session.user.name || "Tim Bekasin",
        authorImageUrl: session.user.image || null,
        location: location?.trim() || null,
        sourceName: sourceName?.trim() || null,
        sourceUrl: cleanSourceUrl,
        categoryId: categoryId || null,
        ...(cleanTags.length > 0 && {
          tags: {
            connectOrCreate: cleanTags.map((tag) => {
              const tagSlug = toSlug(tag);
              return {
                where: { slug: tagSlug },
                create: { name: tag, slug: tagSlug },
              };
            }),
          },
        }),
      },
      include: {
        category: true,
        tags: true,
      },
    });

    return NextResponse.json({
      message: "Artikel berhasil dibuat",
      article,
    });
  } catch (error) {
    console.error("Error creating article:", error);
    return NextResponse.json(
      { error: "Failed to create article" },
      { status: 500 }
    );
  }
}
