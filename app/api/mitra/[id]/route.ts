// app/api/mitra/[id]/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Prisma, Partner } from "@prisma/client";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const partnerId = params.id;

    if (!partnerId) {
      return NextResponse.json(
        { error: "Partner ID is required" },
        { status: 400 }
      );
    }

    const partnerDataFromDb = await prisma.partner.findUnique({
      where: {
        id: partnerId,
        status: "APPROVED",
      },
      include: {
        materials: {
          orderBy: {
            createdAt: "desc",
          },
        },
        services: {
          orderBy: {
            createdAt: "desc",
          },
        },
        works: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    } satisfies Prisma.PartnerFindUniqueArgs);

    if (!partnerDataFromDb) {
      return NextResponse.json(
        { error: "Mitra tidak ditemukan atau belum disetujui" },
        { status: 404 }
      );
    }
    let expertiseArray: string[] = [];
    try {
      if (
        partnerDataFromDb.expertise &&
        typeof partnerDataFromDb.expertise === "string"
      ) {
        const parsedExpertise = JSON.parse(
          partnerDataFromDb.expertise as string
        );
        if (
          Array.isArray(parsedExpertise) &&
          parsedExpertise.every((item) => typeof item === "string")
        ) {
          expertiseArray = parsedExpertise;
        }
      } else if (
        Array.isArray(partnerDataFromDb.expertise) &&
        partnerDataFromDb.expertise.every((item) => typeof item === "string")
      ) {
        expertiseArray = partnerDataFromDb.expertise as string[];
      }
    } catch (e) {
      console.error(
        "Failed to parse expertise JSON for partner:",
        partnerDataFromDb.id,
        e
      );
    }

    const partnerForFrontend = {
      id: partnerDataFromDb.id,
      businessName: partnerDataFromDb.businessName,
      description: partnerDataFromDb.description,
      expertise: expertiseArray,
      location: partnerDataFromDb.location,

      contactPhone: partnerDataFromDb.phoneNumber,
      contactEmail: partnerDataFromDb.email,

      website: partnerDataFromDb.website,
      instagram: partnerDataFromDb.instagram,
      facebook: partnerDataFromDb.facebook,
      image: partnerDataFromDb.image,
      address: partnerDataFromDb.address,

      materialNeeds: partnerDataFromDb.materials,
      services: partnerDataFromDb.services,
      works: partnerDataFromDb.works.map((work) => ({
        id: work.id,
        title: work.title,
        description: work.description,
        images: work.images,
        category: work.category,
        tags: work.tags,
        createdAt: work.createdAt.toISOString(),
      })),
    };

    return NextResponse.json({ partner: partnerForFrontend });
  } catch (error) {
    console.error("Error fetching partner details:", error);
    let errorMessage = "Terjadi kesalahan saat memuat data mitra";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    return NextResponse.json(
      { error: errorMessage, details: String(error) },
      { status: 500 }
    );
  }
}
