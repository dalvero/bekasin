// app/api/public/store-info/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Asumsi kamu mengambil info toko utama (misalnya, toko pertama yang ada)
    // Jika ada banyak toko, kamu perlu logika lain untuk menentukan toko mana yang diambil
    const storeProfile = await prisma.storeProfile.findFirst({
      where: {
        // Kamu bisa menambahkan filter di sini jika perlu,
        // misalnya, isDefault: true
      },
      select: {
        contactInfo: true, // Ambil hanya informasi yang dibutuhkan
      },
    });

    if (!storeProfile) {
      return NextResponse.json(
        { error: "Informasi kontak toko tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(storeProfile);
  } catch (error) {
    console.error("Error fetching public store info:", error);
    return NextResponse.json(
      { error: "Gagal mengambil informasi toko." },
      { status: 500 }
    );
  }
}

// Handler ini hanya untuk GET, jadi tidak perlu method lain.
