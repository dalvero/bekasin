// app/api/profile/me/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { z } from "zod";
import { Prisma } from "@prisma/client";

const updateUserProfileSchema = z.object({
  name: z
    .string()
    .min(3, "Nama minimal 3 karakter")
    .max(50, "Nama maksimal 50 karakter")
    .optional(),
  bio: z
    .string()
    .max(250, "Bio maksimal 250 karakter")
    .transform((val) => (val.trim() === "" ? null : val.trim()))
    .nullable()
    .optional(),
  phoneNumber: z
    .string()
    .regex(
      /^\+?[0-9\s-]{7,15}$/,
      "Format nomor telepon tidak valid. Contoh: 08123456789 atau +628123456789"
    )
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional(),
  image: z
    .string()
    .max(2048, "URL/Path avatar terlalu panjang.")
    .transform((val) => (val.trim() === "" ? null : val.trim()))
    .nullable()
    .optional(),
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized: Anda harus login." },
      { status: 401 }
    );
  }
  const userId = session.user.id;

  try {
    const userProfile = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        image: true,
        bio: true,
        phoneNumber: true,
      },
    });

    if (!userProfile) {
      return NextResponse.json(
        { error: "Profil pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      name: userProfile.name,
      email: userProfile.email,
      image: userProfile.image || null,
      bio: userProfile.bio || "",
      phoneNumber: userProfile.phoneNumber || "",
    });
  } catch (error) {
    console.error(
      "Error fetching user profile (API GET /api/profile/me):",
      error
    );
    return NextResponse.json(
      { error: "Gagal mengambil data profil pengguna." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized: Anda harus login." },
      { status: 401 }
    );
  }
  const userId = session.user.id;

  try {
    const body = await request.json();
    const validation = updateUserProfileSchema.safeParse(body);

    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      console.error("Update User Profile Validation Errors:", formattedErrors);
      return NextResponse.json(
        { error: "Data profil tidak valid.", details: formattedErrors },
        { status: 400 }
      );
    }

    const { name, bio, phoneNumber, image } = validation.data;

    const dataToUpdate: Prisma.UserUpdateInput & {
      phoneNumber?: string | null;
    } = {};
    if (name !== undefined) dataToUpdate.name = name;
    if (bio !== undefined) dataToUpdate.bio = bio;
    if (phoneNumber !== undefined) dataToUpdate.phoneNumber = phoneNumber;
    if (image !== undefined) dataToUpdate.image = image;

    if (Object.keys(dataToUpdate).length === 0) {
      return NextResponse.json(
        { message: "Tidak ada data yang diubah." },
        { status: 200 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        bio: true,
        phoneNumber: true,
        role: true,
      },
    });

    return NextResponse.json({
      message: "Profil berhasil diperbarui.",
      user: updatedUser,
    });
  } catch (error) {
    console.error(
      "Error updating user profile (API PUT /api/profile/me):",
      error
    );
    return NextResponse.json(
      { error: "Gagal memperbarui profil pengguna." },
      { status: 500 }
    );
  }
}
