// app/api/admin/seller-applications/[userId]/approve/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { Prisma, SellerApplicationStatus } from "@prisma/client";

export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const adminUserId = session.user.id;
  const { userId: userToApproveId } = params;

  if (!userToApproveId) {
    return NextResponse.json({ error: "User ID diperlukan." }, { status: 400 });
  }

  try {
    const userToApprove = await prisma.user.findUnique({
      where: { id: userToApproveId },
      select: {
        sellerApplicationStatus: true,
        sellerApplicationData: true,
        email: true,
        name: true,
      },
    });

    if (!userToApprove) {
      return NextResponse.json(
        { error: "User tidak ditemukan." },
        { status: 404 }
      );
    }
    if (
      userToApprove.sellerApplicationStatus !== SellerApplicationStatus.PENDING
    ) {
      return NextResponse.json(
        {
          error: "Aplikasi ini tidak dalam status pending atau sudah diproses.",
        },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const appData = userToApprove.sellerApplicationData as any;
    const storeNameFromApp =
      appData?.requestedStoreName ||
      userToApprove.name ||
      `Toko-${userToApproveId.substring(0, 5)}`;
    const descriptionFromApp = appData?.storeDescription || "";
    const locationFromApp =
      `${appData?.storeAddress || ""}, ${appData?.storeCity || ""}, ${appData?.storeProvince || ""}`
        .trim()
        .replace(/^,|,$/g, "");

    const result = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: userToApproveId },
        data: {
          role: "SELLER",
          sellerApplicationStatus: SellerApplicationStatus.APPROVED,
          sellerApplicationReviewedAt: new Date(),
          sellerApplicationReviewerId: adminUserId,
        },
      });

      const generateSlug = (str: string) =>
        str
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "");
      const potentialSlug = generateSlug(storeNameFromApp);
      let counter = 0;
      let finalSlug = potentialSlug;
      while (await tx.storeProfile.findUnique({ where: { slug: finalSlug } })) {
        counter++;
        finalSlug = `${potentialSlug}-${counter}`;
        if (counter > 100) {
          finalSlug = `${potentialSlug}-${Date.now().toString().slice(-5)}`;
          break;
        }
      }

      const storeProfile = await tx.storeProfile.upsert({
        where: { userId: userToApproveId },
        update: {
          storeName: storeNameFromApp,
          slug: finalSlug,
          description: descriptionFromApp,
          location: locationFromApp || null,
        },
        create: {
          userId: userToApproveId,
          storeName: storeNameFromApp,
          slug: finalSlug,
          description: descriptionFromApp,
          location: locationFromApp || null,
        },
      });
      return { updatedUser, storeProfile };
    });

    // TODO:

    return NextResponse.json({
      message: `Pengajuan seller untuk ${userToApprove.email} berhasil disetujui.`,
      userId: result.updatedUser.id,
    });
  } catch (error) {
    console.error(
      `Error approving seller application for ${userToApproveId}:`,
      error
    );
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error:
            "Gagal membuat profil toko, slug mungkin sudah ada. Coba lagi atau ubah nama toko.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menyetujui pengajuan seller." },
      { status: 500 }
    );
  }
}
