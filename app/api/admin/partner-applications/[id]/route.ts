import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Anda harus login terlebih dahulu" },
        { status: 401 }
      );
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses" },
        { status: 403 }
      );
    }

    const { id } = params;
    const { status } = await req.json();

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json(
        { error: "Status tidak valid" },
        { status: 400 }
      );
    }

    const partner = await prisma.$transaction(async (tx) => {
      const existing = await tx.partner.findUnique({
        where: { id },
        include: { user: { select: { id: true, role: true } } },
      });

      if (!existing) {
        return null;
      }

      if (status === "REJECTED") {
        await tx.partner.delete({ where: { id } });
        return existing;
      }

      const updated = await tx.partner.update({
        where: { id },
        data: { status: "APPROVED", reviewedAt: new Date() },
      });

      if (existing.user && existing.user.role !== "ADMIN") {
        await tx.user.update({
          where: { id: existing.userId },
          data: { role: "PARTNER" },
        });
      }

      return updated;
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Aplikasi mitra tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `Aplikasi mitra berhasil ${
        status === "APPROVED" ? "disetujui" : "ditolak"
      }`,
      partner,
    });
  } catch (error) {
    console.error("Error updating partner application:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui status" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Anda harus login terlebih dahulu" },
        { status: 401 }
      );
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses" },
        { status: 403 }
      );
    }

    const { id } = params;

    const deleted = await prisma.$transaction(async (tx) => {
      const existing = await tx.partner.findUnique({
        where: { id },
        include: { user: { select: { id: true, role: true } } },
      });

      if (!existing) return null;

      await tx.partner.delete({ where: { id } });

      if (existing.user?.role === "PARTNER") {
        await tx.user.update({
          where: { id: existing.userId },
          data: { role: "USER" },
        });
      }

      return existing;
    });

    if (!deleted) {
      return NextResponse.json(
        { error: "Data mitra tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Data mitra berhasil dihapus",
    });
  } catch (error) {
    console.error("Error deleting partner:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus data mitra" },
      { status: 500 }
    );
  }
}
