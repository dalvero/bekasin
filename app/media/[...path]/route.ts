import { NextRequest, NextResponse } from "next/server";
import {
  downloadFromSupabaseBucket,
  validateMediaSegments,
} from "@/lib/storage";

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
): Promise<Response> {
  const validated = validateMediaSegments(params.path);
  if (!validated) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const etag = `"${Buffer.from(validated.objectKey).toString("base64url")}"`;
  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, {
      status: 304,
      headers: {
        ETag: etag,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  try {
    const upstream = await downloadFromSupabaseBucket(validated.objectKey);
    if (!upstream.ok || !upstream.body) {
      return new NextResponse("Not Found", { status: 404 });
    }

    // Strip seluruh header internal Supabase; kirim hanya header aman milik aplikasi sendiri
    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": validated.contentType,
        "Content-Disposition": "inline",
        "Cache-Control": "public, max-age=31536000, immutable",
        ETag: etag,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    console.error("Media proxy error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
