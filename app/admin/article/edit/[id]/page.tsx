"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import ArticleEditorForm, {
  ArticleFormData,
} from "@/app/admin/article/components/ArticleEditorForm";

interface Tag {
  id: string;
  name: string;
}

export default function EditArticlePage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const [initialData, setInitialData] = useState<Partial<ArticleFormData> | null>(
    null
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/article/${params.id}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat artikel");
        return res.json();
      })
      .then((data) => {
        const a = data.article;
        setInitialData({
          title: a.title || "",
          content: a.content || "",
          excerpt: a.excerpt || "",
          image: a.mainImageUrl || "",
          mainImageCaption: a.mainImageCaption || "",
          authorName: a.authorName || "",
          location: a.location || "",
          publishedAt: a.publishedAt
            ? new Date(a.publishedAt).toISOString().slice(0, 10)
            : "",
          sourceName: a.sourceName || "",
          sourceUrl: a.sourceUrl || "",
          tags: Array.isArray(a.tags) ? a.tags.map((t: Tag) => t.name) : [],
          categoryId: a.categoryId || null,
          status: a.status || "DRAFT",
        });
      })
      .catch((err) => {
        if ((err as Error)?.name === "AbortError") return;
        console.error("Error fetching article:", err);
        toast.error("Gagal memuat data artikel");
        router.push("/admin/article");
      });

    return () => controller.abort();
  }, [params.id, router]);

  if (!initialData) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-teal-600" />
      </div>
    );
  }

  return (
    <ArticleEditorForm
      mode="edit"
      articleId={params.id}
      initialData={initialData}
    />
  );
}
