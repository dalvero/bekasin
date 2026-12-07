// app/api/admin/kecamatan-details/[id]/route.ts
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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const detail = await prisma.kecamatanDetail.findUnique({ where: { id } });
    if (!detail) {
      return NextResponse.json(
        { error: "Detail kecamatan tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json(detail);
  } catch (error) {
    console.error(`Error fetching kecamatan detail ${id}:`, error);
    return NextResponse.json(
      { error: "Gagal mengambil data kecamatan." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    if ("nama" in body) {
      if (typeof body.nama !== "string" || body.nama.trim() === "") {
        return NextResponse.json(
          { error: "Nama kecamatan tidak boleh kosong." },
          { status: 400 }
        );
      }
      body.nama = body.nama.trim();
    }

    const payload = pickKecamatanPayload(body);

    const updatedDetail = await prisma.kecamatanDetail.update({
      where: { id },
      data: payload as Prisma.KecamatanDetailUpdateInput,
    });
    return NextResponse.json(updatedDetail);
  } catch (error: unknown) {
    console.error(`Error updating kecamatan detail ${id}:`, error);
    const prismaErr = error as { code?: string; meta?: { target?: string[] } };
    if (
      prismaErr.code === "P2002" &&
      prismaErr.meta?.target?.includes("nama")
    ) {
      return NextResponse.json(
        { error: "Nama kecamatan sudah ada untuk entri lain." },
        { status: 409 }
      );
    }
    if (prismaErr.code === "P2025") {
      return NextResponse.json(
        { error: "Detail kecamatan yang akan diupdate tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Gagal mengupdate data kecamatan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  try {
    const session = await getAuthSession();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.kecamatanDetail.delete({ where: { id } });
    return NextResponse.json(
      { message: "Detail kecamatan berhasil dihapus." },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error deleting kecamatan detail ${id}:`, error);
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json(
        { error: "Detail kecamatan yang akan dihapus tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menghapus data kecamatan." },
      { status: 500 }
    );
  }
}
