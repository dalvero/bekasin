import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import {
  ALLOWED_UPLOAD_FOLDERS,
  detectImageSignature,
  uploadToSupabaseBucket,
} from "@/lib/storage";

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const session = await getAuthSession();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized: Silakan login terlebih dahulu.", success: false },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    let folder = searchParams.get("folder")?.trim() || "";
    const contentType = request.headers.get("content-type") || "";

    let bytes: Uint8Array;
    let originalName = searchParams.get("filename") || "upload";

    if (contentType.includes("multipart/form-data")) {
      let formData: FormData;
      try {
        formData = await request.formData();
      } catch {
        return NextResponse.json(
          { error: "Format form-data tidak valid.", success: false },
          { status: 400 }
        );
      }

      if (!folder) {
        const folderField = formData.get("folder");
        if (typeof folderField === "string") {
          folder = folderField.trim();
        }
      }

      const formFile = formData.get("file");
      if (!formFile || !(formFile instanceof File)) {
        return NextResponse.json(
          { error: "File gambar tidak ditemukan.", success: false },
          { status: 400 }
        );
      }

      originalName = formFile.name || originalName;
      bytes = new Uint8Array(await formFile.arrayBuffer());
    } else if (contentType.startsWith("image/")) {
      bytes = new Uint8Array(await request.arrayBuffer());
    } else {
      return NextResponse.json(
        {
          error: "Content-Type tidak didukung. Gunakan multipart/form-data atau image/*.",
          success: false,
        },
        { status: 400 }
      );
    }

    const folderRule = ALLOWED_UPLOAD_FOLDERS[folder];
    if (!folderRule) {
      return NextResponse.json(
        {
          error: "Kategori folder upload tidak valid atau tidak diizinkan.",
          success: false,
        },
        { status: 400 }
      );
    }

    if (folderRule.adminOnly && session.user.role !== "ADMIN") {
      return NextResponse.json(
        {
          error: "Forbidden: Hanya Admin yang dapat mengunggah ke folder ini.",
          success: false,
        },
        { status: 403 }
      );
    }

    if (bytes.byteLength === 0) {
      return NextResponse.json(
        { error: "File kosong.", success: false },
        { status: 400 }
      );
    }

    if (bytes.byteLength > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: "Ukuran file terlalu besar (maksimal 8MB).",
          success: false,
        },
        { status: 400 }
      );
    }

    const detected = detectImageSignature(bytes);
    if (!detected) {
      return NextResponse.json(
        {
          error:
            "Format file tidak diizinkan. Hanya gambar asli JPG, PNG, WebP, atau GIF yang diperbolehkan.",
          success: false,
        },
        { status: 400 }
      );
    }

    const { publicUrl } = await uploadToSupabaseBucket(
      folder,
      bytes,
      detected.mime,
      detected.ext
    );

    return NextResponse.json({
      url: publicUrl,
      success: true,
      fileInfo: {
        type: detected.mime,
        size: bytes.byteLength,
        originalName,
      },
    });
  } catch (error) {
    console.error("Upload API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Gagal mengunggah gambar.",
        success: false,
      },
      { status: 500 }
    );
  }
}
