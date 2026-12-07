// app/api/mystore/store-profile/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { z } from "zod";
import { Prisma } from "@prisma/client";

const imagePathOrUrl = z
  .string()
  .refine(
    (val) =>
      val.startsWith("/media/") ||
      val.startsWith("/img/") ||
      /^https?:\/\/.+/.test(val),
    "URL gambar tidak valid."
  );

const storeProfileSchema = z.object({
  storeName: z
    .string()
    .min(3, "Nama toko minimal 3 karakter.")
    .max(70, "Nama toko maksimal 70 karakter.")
    .optional(),
  slug: z
    .string()
    .min(3, "Slug toko minimal 3 karakter.")
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh berisi huruf kecil, angka, dan strip."
    )
    .optional(),
  description: z
    .string()
    .max(1000, "Deskripsi maksimal 1000 karakter.")
    .nullable()
    .optional(),
  logoUrl: imagePathOrUrl.nullable().optional(),
  bannerUrl: imagePathOrUrl.nullable().optional(),
  location: z
    .string()
    .max(150, "Lokasi maksimal 150 karakter.")
    .nullable()
    .optional(),
  latitude: z
    .number()
    .min(-90, "Latitude harus antara -90 dan 90")
    .max(90, "Latitude harus antara -90 dan 90")
    .nullable()
    .optional(),
  longitude: z
    .number()
    .min(-180, "Longitude harus antara -180 dan 180")
    .max(180, "Longitude harus antara -180 dan 180")
    .nullable()
    .optional(),
  contactInfo: z.record(z.string(), z.any()).nullable().optional(),
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json(
      { error: "Unauthorized: Hanya penjual yang dapat mengakses." },
      { status: 401 }
    );
  }
  const userId = session.user.id;

  try {
    const storeProfile = await prisma.storeProfile.findUnique({
      where: { userId: userId },
      select: {
        storeName: true,
        slug: true,
        description: true,
        logoUrl: true,
        bannerUrl: true,
        location: true,
        contactInfo: true,
      },
    });

    if (!storeProfile) {
      console.log(
        `StoreProfile not found for user ${userId}, returning empty structure.`
      );
      return NextResponse.json({
        storeName: session.user.name || "",
        slug: "",
        description: null,
        logoUrl: session.user.image || null,
        bannerUrl: null,
        location: null,
        contactInfo: null,
      });
    }
    if (
      storeProfile.contactInfo &&
      typeof storeProfile.contactInfo === "string"
    ) {
      try {
        storeProfile.contactInfo = JSON.parse(storeProfile.contactInfo);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) {
        console.warn(
          "Failed to parse contactInfo JSON from DB, returning as is."
        );
      }
    }

    return NextResponse.json(storeProfile);
  } catch (error) {
    console.error("Error fetching store profile (API GET):", error);
    return NextResponse.json(
      { error: "Gagal mengambil profil toko." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "SELLER") {
    return NextResponse.json(
      { error: "Unauthorized: Hanya penjual yang dapat mengakses." },
      { status: 401 }
    );
  }
  const userId = session.user.id;

  try {
    const body = await request.json();
    const validation = storeProfileSchema.safeParse(body);

    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      console.error("Store Profile Validation Errors:", formattedErrors);
      return NextResponse.json(
        { error: "Data profil toko tidak valid.", details: formattedErrors },
        { status: 400 }
      );
    }

    const {
      storeName,
      slug,
      description,
      logoUrl,
      bannerUrl,
      location,
      latitude,
      longitude,
      contactInfo,
    } = validation.data;
    const dataForDb: Prisma.StoreProfileUpdateInput = {};

    if (storeName !== undefined) dataForDb.storeName = { set: storeName };
    if (description !== undefined) dataForDb.description = { set: description };
    if (logoUrl !== undefined) dataForDb.logoUrl = { set: logoUrl };
    if (bannerUrl !== undefined) dataForDb.bannerUrl = { set: bannerUrl };
    if (location !== undefined) dataForDb.location = { set: location };
    if (latitude !== undefined) dataForDb.latitude = { set: latitude };
    if (longitude !== undefined) dataForDb.longitude = { set: longitude };
    if (contactInfo !== undefined)
      dataForDb.contactInfo = contactInfo as Prisma.InputJsonValue | undefined;

    let slugToUse = slug;
    const existingProfile = await prisma.storeProfile.findUnique({
      where: { userId },
    });

    if (slugToUse) {
      const storeWithThisSlug = await prisma.storeProfile.findFirst({
        where: { slug: slugToUse, NOT: { userId: userId } },
      });
      if (storeWithThisSlug) {
        return NextResponse.json(
          {
            error: "Slug toko sudah digunakan.",
            details: { slug: ["Slug ini sudah dipakai toko lain."] },
          },
          { status: 409 }
        );
      }
      dataForDb.slug = { set: slugToUse };
    } else if (!existingProfile && storeName) {
      const generateDefaultSlug = (name: string) =>
        name
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "") + `-${userId.substring(0, 4)}`;
      slugToUse = generateDefaultSlug(storeName);
      let counter = 1;
      let finalGeneratedSlug = slugToUse;
      while (
        await prisma.storeProfile.findUnique({
          where: { slug: finalGeneratedSlug },
        })
      ) {
        finalGeneratedSlug = `${slugToUse}-${counter}`;
        counter++;
        if (counter > 10) {
          finalGeneratedSlug = `${slugToUse}-${Date.now()}`;
          break;
        }
      }
      dataForDb.slug = finalGeneratedSlug;
    }
    const upsertedStoreProfile = await prisma.storeProfile.upsert({
      where: { userId: userId },
      update: dataForDb,
      create: {
        userId: userId,
        storeName:
          storeName || session.user.name || `Toko-${userId.substring(0, 5)}`,
        slug:
          typeof dataForDb.slug === "object" && dataForDb.slug.set
            ? dataForDb.slug.set
            : (
                storeName ||
                session.user.name ||
                `toko-${userId.substring(0, 5)}`
              )
                .toLowerCase()
                .replace(/\s+/g, "-")
                .replace(/[^a-z0-9-]/g, "") + `-${userId.substring(0, 3)}-new`,
        description: description,
        logoUrl: logoUrl,
        bannerUrl: bannerUrl,
        location: location,
        latitude: latitude,
        longitude: longitude,
        contactInfo: contactInfo as Prisma.InputJsonValue | undefined,
      },
      select: {
        storeName: true,
        slug: true,
        logoUrl: true,
        bannerUrl: true,
        description: true,
        location: true,
        contactInfo: true,
        id: true,
        userId: true,
      },
    });

    return NextResponse.json({
      message: "Profil toko berhasil disimpan.",
      storeProfile: upsertedStoreProfile,
    });
  } catch (error) {
    console.error("Error updating store profile (API PUT):", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (
        error.code === "P2002" &&
        (error.meta?.target as string[])?.includes("slug")
      ) {
        return NextResponse.json(
          {
            error: "Slug toko sudah digunakan.",
            details: { slug: ["Slug ini sudah dipakai toko lain."] },
          },
          { status: 409 }
        );
      }
    }
    return NextResponse.json(
      { error: "Gagal menyimpan profil toko." },
      { status: 500 }
    );
  }
}
