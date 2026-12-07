// app/api/admin/kecamatan-details/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { getAuthSession } from "@/lib/auth";

const ALLOWED_FIELDS = [
  "nama",
  "kabupatenKota",
  "deskripsi",
  "sejarahSingkat",
  "luasWilayah",
  "jumlahPenduduk",
  "jumlahKelurahan",
  "jumlahDesa",
  "potensiUtama",
  "kantorAlamat",
  "kantorTelepon",
  "kantorEmail",
  "websiteResmi",
  "logoKecamatanUrl",
  "bannerKecamatanUrl",
  "galeriFotoUrls",
  "dataTambahan",
] as const;

function pickKecamatanPayload(body: Record<string, unknown>) {
  const picked: Record<string, unknown> = {};
  for (const key of ALLOWED_FIELDS) {
    if (key in body) {
      picked[key] = body[key];
    }
  }
  return picked;
}

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const details = await prisma.kecamatanDetail.findMany({
      orderBy: { nama: "asc" },
    });
    return NextResponse.json(details);
  } catch (error) {
    console.error("Error fetching kecamatan details:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data kecamatan." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    if (typeof body?.nama !== "string" || !body.nama.trim()) {
      return NextResponse.json(
        { error: "Nama kecamatan wajib diisi." },
        { status: 400 }
      );
    }

    const payload = pickKecamatanPayload(body);
    payload.nama = body.nama.trim();

    const newDetail = await prisma.kecamatanDetail.create({
      data: payload as Prisma.KecamatanDetailCreateInput,
    });
    return NextResponse.json(newDetail, { status: 201 });
  } catch (error: unknown) {
    console.error("Error creating kecamatan detail:", error);
    const prismaErr = error as { code?: string; meta?: { target?: string[] } };
    if (
      prismaErr.code === "P2002" &&
      prismaErr.meta?.target?.includes("nama")
    ) {
      return NextResponse.json(
        { error: "Nama kecamatan sudah ada." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal membuat data kecamatan." },
      { status: 500 }
    );
  }
}
