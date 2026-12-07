import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAuthSession();

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized: Access denied." },
        { status: 401 }
      );
    }

    const article = await prisma.article.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        tags: true,
      },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    return NextResponse.json({ article });
  } catch (error) {
    console.error("Error fetching article:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const existingArticle = await prisma.article.findUnique({
      where: { id: params.id },
      include: {
        tags: true,
      },
    });

    if (!existingArticle) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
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

    const baseSlug = toSlug(title);
    const conflictingSlug = await prisma.article.findFirst({
      where: { slug: baseSlug, NOT: { id: params.id } },
      select: { id: true },
    });
    const slug = conflictingSlug
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;
    const parsedPublishedAt = publishedAt
      ? new Date(publishedAt)
      : status === "PUBLISHED" && !existingArticle.publishedAt
        ? new Date()
        : existingArticle.publishedAt;

    const article = await prisma.article.update({
      where: { id: params.id },
      data: {
        title: title.trim(),
        content: content || "",
        excerpt: excerpt?.trim() || null,
        slug,
        mainImageUrl: image || null,
        mainImageCaption: mainImageCaption?.trim() || null,
        authorName:
          authorName?.trim() || existingArticle.authorName || "Tim Bekasin",
        location: location?.trim() || null,
        sourceName: sourceName?.trim() || null,
        sourceUrl: cleanSourceUrl,
        status,
        publishedAt:
          parsedPublishedAt && !Number.isNaN(parsedPublishedAt.getTime())
            ? parsedPublishedAt
            : null,
        categoryId: categoryId || null,
        tags: {
          disconnect: existingArticle.tags.map((tag) => ({ id: tag.id })),
          ...(cleanTags.length > 0 && {
            connectOrCreate: cleanTags.map((tag) => {
              const tagSlug = toSlug(tag);
              return {
                where: { slug: tagSlug },
                create: { name: tag, slug: tagSlug },
              };
            }),
          }),
        },
      },
      include: {
        category: true,
        tags: true,
      },
    });

    return NextResponse.json({
      message: "Artikel berhasil diperbarui",
      article,
    });
  } catch (error) {
    console.error("Error updating article:", error);
    return NextResponse.json(
      { error: "Failed to update article" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAuthSession();

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized: Access denied." },
        { status: 401 }
      );
    }

    const article = await prisma.article.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: "Article deleted successfully",
      article,
    });
  } catch (error: unknown) {
    console.error("Error deleting article:", error);
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json(
        { error: "Article not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Failed to delete article" },
      { status: 500 }
    );
  }
}
