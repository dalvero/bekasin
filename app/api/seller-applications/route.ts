// app/api/seller-applications/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth"; // Pastikan path ini benar
import { z } from "zod";
import { SellerApplicationStatus } from "@prisma/client"; // Impor enum

// Skema Zod untuk validasi data pendaftaran seller
// Sesuaikan field ini dengan apa yang ada di form pendaftaran sellermu
const sellerApplicationSchema = z.object({
  requestedStoreName: z
    .string()
    .min(3, "Nama toko minimal 3 karakter")
    .max(50, "Nama toko maksimal 50 karakter"),
  storeDescription: z
    .string()
    .min(10, "Deskripsi toko minimal 10 karakter")
    .max(500, "Deskripsi toko maksimal 500 karakter"),
  // Lokasi bisa lebih detail, contoh:
  storeAddress: z.string().min(5, "Alamat toko diperlukan").max(255),
  storeCity: z.string().min(1, "Kota toko diperlukan").max(50),
  storeProvince: z.string().min(1, "Provinsi toko diperlukan").max(50),
  // storePostalCode: z.string().optional().nullable(),
  // latitude: z.number().optional().nullable(),
  // longitude: z.number().optional().nullable(),
  applicationNotes: z
    .string()
    .max(500, "Catatan maksimal 500 karakter")
    .optional()
    .nullable(), // Catatan dari user
});

export async function POST(request: NextRequest) {
  const session = await getAuthSession();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized: Anda harus login untuk mengajukan." },
      { status: 401 }
    );
  }

  // Cek apakah user sudah jadi seller atau sudah pernah mengajukan (dan masih pending/approved)
  const currentUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, sellerApplicationStatus: true },
  });

  if (!currentUser) {
    return NextResponse.json(
      { error: "User tidak ditemukan." },
      { status: 404 }
    );
  }

  if (currentUser.role === "SELLER") {
    return NextResponse.json(
      { error: "Anda sudah terdaftar sebagai penjual." },
      { status: 400 }
    );
  }

  if (currentUser.sellerApplicationStatus === SellerApplicationStatus.PENDING) {
    return NextResponse.json(
      { error: "Pengajuan Anda sebelumnya masih dalam proses review." },
      { status: 400 }
    );
  }
  if (
    currentUser.sellerApplicationStatus === SellerApplicationStatus.APPROVED
  ) {
    // Seharusnya role sudah SELLER, tapi sebagai double check
    return NextResponse.json(
      { error: "Pengajuan Anda sudah disetujui. Role Anda seharusnya SELLER." },
      { status: 400 }
    );
  }
  // Jika REJECTED, user boleh mengajukan lagi (atau sesuaikan logikanya)

  try {
    const body = await request.json();
    const validation = sellerApplicationSchema.safeParse(body);

    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      console.error("Seller Application Validation Errors:", formattedErrors);
      return NextResponse.json(
        { error: "Data pendaftaran tidak valid.", details: formattedErrors },
        { status: 400 }
      );
    }

    const applicationData = validation.data;

    // Simpan data aplikasi ke field User
    // Kita simpan semua data form ke sellerApplicationData (JSON)
    // dan set statusnya ke PENDING
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        sellerApplicationStatus: SellerApplicationStatus.PENDING,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        sellerApplicationData: applicationData as any, // Prisma akan handle JSON serialization
        // Kosongkan field review admin jika mengajukan ulang setelah ditolak
        sellerApplicationReviewedAt: null,
        sellerApplicationReviewerId: null,
        // Simpan catatan dari user jika ada di applicationData atau field terpisah
        // applicationNotes jika field terpisah: applicationData.applicationNotes,
      },
      select: { id: true, sellerApplicationStatus: true }, // Kembalikan info yang relevan
    });

    // TODO (Opsional Lanjutan): Kirim notifikasi ke Admin
    // - Bisa via email ke admin
    // - Bisa buat tabel NotifikasiAdmin di DB

    return NextResponse.json(
      {
        message:
          "Pengajuan Anda untuk menjadi penjual telah berhasil dikirim dan sedang direview.",
        applicationStatus: updatedUser.sellerApplicationStatus,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error submitting seller application:", error);
    // Handle error Prisma spesifik jika ada
    return NextResponse.json(
      { error: "Gagal mengirim pengajuan." },
      { status: 500 }
    );
  }
}
