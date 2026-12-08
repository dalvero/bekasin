import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const stores = await prisma.storeProfile.findMany({
      where: {
        latitude: {
          not: null,
        },
        longitude: {
          not: null,
        },
      },
      select: {
        id: true,
        userId: true,
        logoUrl: true,
        bannerUrl: true,
        storeName: true,
        latitude: true,
        longitude: true,
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        description: true,
      },
    });

    // Ubah data agar sesuai interface Seller
    const transformedSellers = stores.map((store) => ({
      id: store.id,
      name: store.storeName,
      location: [store.latitude!, store.longitude!] as [number, number],
      category: "Store", // StoreProfile tidak memiliki field category
      description: store.description || "",
      ownerName: store.user.name || "",
      ownerImage: store.user.image || "",
    }));

    return NextResponse.json(transformedSellers);
  } catch (error) {
    console.error("Error fetching sellers:", error);
    return NextResponse.json(
      { error: "Failed to fetch sellers" },
      { status: 500 }
    );
  }
}
