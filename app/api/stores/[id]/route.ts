// app/api/stores/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Condition } from "@prisma/client";

// Interface ini harus SINKRON dengan StorePage.tsx dan StoreSingleProductCard.tsx
// dan juga dengan apa yang di-return oleh API ini.
interface ProductItemForStorePage {
  id: string;
  title: string;
  price: number; // Harga dalam Rupiah
  images: string[]; // Array URL string (gambar pertama atau semua)
  slug: string; // Slug produk untuk URL, diambil dari product.id jika tidak ada field slug khusus
  sold: boolean; // Status terjual (true jika terjual, false jika belum)
  rating?: number; // Rata-rata rating dari reviews
  category?: string;
  condition?: Condition;
  stock?: number;
  views?: number;
  locationCity?: string;
  brand?: string;
}

interface StoreOfferItemForStorePage {
  id: string;
  name: string;
  description: string;
  quantity: string | null;
  unit: string | null;
  imageUrls: string[]; // Dari schema StoreOffer adalah String[], bukan null
}

interface StoreDataForFrontend {
  id: string; // Bisa ID User atau ID StoreProfile
  storeName: string; // Nama toko
  storeSlug: string | null; // Slug toko
  logoUrl: string | null; // Logo toko
  bannerUrl: string | null; // Banner toko (belum ada di query, bisa ditambahkan jika perlu)
  description: string | null; // Deskripsi toko
  // followers: number; // Perlu implementasi follow system
  locationCity: string | null; // Lokasi kota toko
  totalProducts: number; // Jumlah semua produk (published + unpublished)
  totalPublishedProducts: number; // Produk yang dipublikasi
  totalSoldProducts: number; // Produk yang statusnya terjual
  storeOverallRating: number; // Rating keseluruhan toko
  // totalSalesValue: number; // Omzet (perlu query OrderItem)
  joinDate: string; // Tanggal bergabung seller
  // isFollowing: boolean; // Perlu implementasi follow system & user session
  products: ProductItemForStorePage[]; // Daftar produk toko
  storeOffers: StoreOfferItemForStorePage[] | null; // Daftar penawaran material
  sellerPhoneNumber: string | null; // Nomor telepon penjual/toko
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } } // id di sini adalah User ID (sellerId)
) {
  try {
    const userId = params.id; // Ini adalah ID User (seller)

    if (!userId) {
      return NextResponse.json(
        { error: "Store User ID is required" },
        { status: 400 }
      );
    }

    // 1. Ambil data User dan StoreProfile terkait
    const sellerUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        image: true, // Avatar user, bisa jadi fallback logo
        createdAt: true,
        phoneNumber: true, // Nomor telepon user
        storeProfile: {
          select: {
            id: true,
            storeName: true,
            slug: true,
            description: true,
            logoUrl: true,
            bannerUrl: true, // Tambahkan jika mau dipakai
            location: true, // Misal "Kota, Provinsi"
            contactInfo: true, // JSON
          },
        },
        // Ambil produk yang dijual oleh user ini
        productsSold: {
          where: {
            isPublished: true, // Hanya produk yang dipublikasikan
            // Tidak filter isSold karena kita ingin tampilkan semua produk toko
          },
          take: 20, // Ambil sejumlah produk, bisa ditambah param pagination nanti
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            title: true,
            // slug: true, // Jika ada field slug di model Product, uncomment dan tambahkan
            price: true, // Harga dalam unit terkecil (misal, cents)
            images: true, // JSON, diharapkan string[]
            category: true,
            condition: true,
            stock: true,
            isSold: true,
            views: true,
            locationCity: true,
            brand: true,
            reviews: {
              // Untuk menghitung rating per produk
              select: {
                rating: true,
              },
            },
          },
        },
        // Ambil penawaran material dari user ini
        storeOfferedMaterials: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            name: true,
            description: true,
            quantity: true,
            unit: true,
            imageUrls: true, // Harusnya sudah string[]
          },
        },
      },
    });

    if (!sellerUser) {
      return NextResponse.json(
        { error: "Toko (Penjual) tidak ditemukan" },
        { status: 404 }
      );
    }

    // 2. Transformasi Produk untuk Frontend
    const productsForFrontend: ProductItemForStorePage[] = (
      sellerUser.productsSold || []
    ).map((product) => {
      let parsedImages: string[] = [];
      const rawImages = product.images;

      if (Array.isArray(rawImages)) {
        parsedImages = rawImages.filter(
          (img) => typeof img === "string"
        ) as string[];
      } else if (typeof rawImages === "string") {
        try {
          const temp = JSON.parse(rawImages);
          if (Array.isArray(temp)) {
            parsedImages = temp.filter((img) => typeof img === "string");
          } else if (typeof temp === "object" && temp !== null) {
            parsedImages = Object.values(temp).filter(
              (val) => typeof val === "string"
            );
          }
        } catch (e) {
          console.error(
            `Gagal parse images JSON string untuk produk ${product.id}:`,
            rawImages,
            e
          );
        }
      } else if (typeof rawImages === "object" && rawImages !== null) {
        parsedImages = Object.values(rawImages).filter(
          (val) => typeof val === "string"
        );
      }

      const totalRating = (product.reviews || []).reduce(
        (sum, review) => sum + review.rating,
        0
      );
      const averageRating =
        (product.reviews || []).length > 0
          ? totalRating / product.reviews.length
          : undefined; // Jadi undefined jika tidak ada review

      return {
        id: product.id,
        title: product.title,
        // Asumsi harga dalam cents, bagi 100. Jika sudah Rupiah, hapus /100
        price: product.price,
        images: parsedImages, // Kirim semua URL gambar yang valid
        // slug: product.slug || product.id, // Gunakan slug jika ada, fallback ke ID
        slug: product.id, // Sementara pakai ID jika model Product belum ada slug
        sold: product.isSold, // Langsung boolean status
        rating: averageRating
          ? parseFloat(averageRating.toFixed(1))
          : undefined,
        category: product.category,
        condition: product.condition,
        stock: product.stock,
        views: product.views,
        locationCity: product.locationCity ?? undefined,
        brand: product.brand ?? undefined,
      };
    });

    // 3. Transformasi Store Offers untuk Frontend
    const storeOffersForFrontend: StoreOfferItemForStorePage[] = (
      sellerUser.storeOfferedMaterials || []
    ).map((offer) => ({
      id: offer.id,
      name: offer.name,
      description: offer.description,
      quantity: offer.quantity,
      unit: offer.unit,
      imageUrls: Array.isArray(offer.imageUrls) ? offer.imageUrls : [], // Pastikan array
    }));

    // 4. Hitung Agregat Data Toko
    const totalProductsCount = await prisma.product.count({
      where: { sellerId: userId },
    });
    const totalPublishedProductsCount = productsForFrontend.length; // Sudah difilter isPublished
    const soldItemsAggregate = await prisma.orderItem.aggregate({
      where: {
        product: { sellerId: userId },
        order: {
          status: { notIn: ["CANCELLED", "REFUNDED"] },
        },
      },
      _sum: { quantity: true },
    });
    const totalSoldProductsCount = soldItemsAggregate._sum.quantity ?? 0;

    // Hitung rata-rata rating toko dari semua review produk yang DIPUBLIKASIKAN
    // Kita bisa gunakan produk yang sudah di-fetch (productsForFrontend)
    const allProductRatings = productsForFrontend
      .map((p) => p.rating)
      .filter((r) => r !== undefined) as number[];

    const storeOverallRating =
      allProductRatings.length > 0
        ? allProductRatings.reduce((sum, rating) => sum + rating, 0) /
          allProductRatings.length
        : 0;

    // 5. Ambil Nomor Telepon Toko/Penjual
    let storePhoneNumber: string | null = null;
    if (sellerUser.storeProfile?.contactInfo) {
      try {
        let parsedContactInfo: any;
        if (typeof sellerUser.storeProfile.contactInfo === "string") {
          parsedContactInfo = JSON.parse(sellerUser.storeProfile.contactInfo);
        } else if (
          typeof sellerUser.storeProfile.contactInfo === "object" &&
          sellerUser.storeProfile.contactInfo !== null
        ) {
          parsedContactInfo = sellerUser.storeProfile.contactInfo;
        }
        if (parsedContactInfo && typeof parsedContactInfo.phone === "string") {
          storePhoneNumber = parsedContactInfo.phone;
        }
      } catch (e) {
        console.warn(
          "Gagal parse contactInfo JSON untuk toko:",
          sellerUser.storeProfile?.id,
          e
        );
      }
    }
    if (!storePhoneNumber && sellerUser.phoneNumber) {
      storePhoneNumber = sellerUser.phoneNumber; // Fallback ke nomor telepon user
    }

    // 6. Siapkan data final untuk response
    const responseData: StoreDataForFrontend = {
      id: sellerUser.storeProfile?.id || sellerUser.id, // ID Toko atau fallback ke ID User
      storeName:
        sellerUser.storeProfile?.storeName ||
        sellerUser.name ||
        "Nama Toko Default",
      storeSlug: sellerUser.storeProfile?.slug || null,
      logoUrl:
        sellerUser.storeProfile?.logoUrl ||
        sellerUser.image ||
        "/images/default-store-logo.png",
      bannerUrl: sellerUser.storeProfile?.bannerUrl || null,
      description: sellerUser.storeProfile?.description || null,
      locationCity: sellerUser.storeProfile?.location || null, // Misal "Jakarta Pusat"
      totalProducts: totalProductsCount,
      totalPublishedProducts: totalPublishedProductsCount,
      totalSoldProducts: totalSoldProductsCount,
      storeOverallRating: parseFloat(storeOverallRating.toFixed(1)),
      joinDate: new Date(sellerUser.createdAt).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
      }),
      products: productsForFrontend,
      storeOffers:
        storeOffersForFrontend.length > 0 ? storeOffersForFrontend : null,
      sellerPhoneNumber: storePhoneNumber,
      // followers: 0, // TODO: Implementasi
      // isFollowing: false, // TODO: Implementasi
      // totalSalesValue: 0, // TODO: Implementasi (hitung dari OrderItem)
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error(`Error fetching store data for user ${params.id}:`, error);
    const errorMessage =
      error instanceof Error ? error.message : "Gagal mengambil data toko";
    return NextResponse.json(
      { error: "Gagal mengambil data toko", details: errorMessage },
      { status: 500 }
    );
  }
}
