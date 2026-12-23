// types/index.ts
import { OrderStatus } from "@prisma/client";

export interface SellerOrderDetailItem {
  id: string;
  productId: string;
  productTitle: string;
  productImage: string | null;
  quantity: number;
  priceAtOrder: number;
}

export interface ProductFromAPI {
  location: string;
  id: string;
  title: string;
  slug?: string;
  price: number;
  images?: { url: string }[];
  verifiedSeller?: boolean;
  condition?: string;
  sellerInfo: SellerInfoForProductList;
  sellerName: string;
}
export interface SellerApplicationListItem {
  userId: string;
  userName: string | null;
  userEmail: string | null;
  requestedStoreName: string | null;
  applicationDate: string;
  applicationDetails?: any;
}

export interface ApiArticleItem {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  mainImageUrl?: string;
  publishedAt?: string | null;
  authorName?: string;
  location?: string;
  category?: ApiCategory;
  tags?: ApiArticleTag[];
}

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
}

export interface ApiArticleTag {
  id: string;
  name: string;
  slug: string;
}

export interface SellerOrderDetail {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  phoneNumber?: string | null;
  orderNotes?: string | null;
  shippingCost: number;
  shippingMethod?: string | null;
  paymentMethod?: string | null;
  paymentStatus: string;
  paymentStatusLabel?: string;
  deliveryEstimate?: {
    minDays: number;
    maxDays: number;
    label: string;
    estimatedRange: string;
  };
  totalAmount: number;
  status: OrderStatus;
  items: SellerOrderDetailItem[];
}
export interface SellerOrderListItem {
  id: string;
  createdAt: string;
  customerName: string;
  totalAmount: number;
  itemCount: number;
  firstProductTitle?: string;
  firstProductImage?: string | null;
  shippingMethod?: string | null;
  paymentMethod?: string | null;
  status: OrderStatus;
  paymentStatus: string;
  paymentStatusLabel?: string;
  deliveryEstimate?: {
    minDays: number;
    maxDays: number;
    label: string;
    estimatedRange: string;
  };
}
export interface ImageItem {
  id: string;
  url: string;
}

export interface VariantOption {
  id: string;
  name: string;
  additionalPrice: number; // Ingat, ini bisa jadi dalam sen dari API
}

export interface MapStoreData {
  storeName: string;
  latitude: number | null;
  longitude: number | null;
  logoUrl?: string;
  locationText?: string;
  slug: string;
  category: string;
}

export interface VariantGroup {
  name: string;
  options: VariantOption[];
}

export interface StoreDataForProductPage {
  longitude: any;
  latitude: any;
  id: string;
  name: string;
  logo: string | null;
  followers: number;
  locationCity?: string | null; // Sesuai kebutuhan StoreInfoCard
  logoUrl?: string;
  contactInfo?: {
    phone?: string;
    email?: string;
  } | null;
  sellerPhoneNumber?: string | null;
}
export interface StoreProfileData {
  storeName: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  location: string | null; // Contoh: "Kota, Provinsi"
  latitude?: number | null;
  longitude?: number | null;
  contactInfo?: {
    // JSON field, sesuaikan strukturnya
    phone?: string;
    email?: string;
  } | null;
  // Tambahkan field lain dari model StoreProfile jika ada
  // socialMedia?: { instagram?: string; facebook?: string; } | null;
}

export interface ReviewUserData {
  name: string | null;
  image: string | null;
}

export interface ProductReviewData {
  id: string;
  rating: number;
  comment: string | null;
  response?: string | null;
  createdAt: string; // atau Date
  user: ReviewUserData;
}

// Ini adalah tipe utama yang akan digunakan di banyak tempat
export interface ProductData {
  id: string;
  title: string;
  description: string;
  price: number; // Harga dalam Rupiah (setelah konversi dari API)
  condition: string; // Seharusnya string dari enum Prisma, misal "LIKE_NEW"
  category: string;
  subcategory?: string | null;
  images: ImageItem[];
  stock: number;
  isPublished: boolean;
  isSold: boolean;
  sellerId: string; // ID dari user penjual
  locationCity?: string | null;
  locationProvince?: string | null;
  meetupAvailable: boolean;
  brand?: string | null;
  yearOfPurchase?: number | null;
  usageDuration?: string | null;
  reasonForSelling?: string | null;
  defects?: string | null;
  createdAt: string; // Sebaiknya string (ISO date) dari API, bisa di-parse ke Date jika perlu
  updatedAt: string;
  publishedAt?: string | null;
  soldAt?: string | null;
  views: number;
  variants?: VariantGroup[];
  store: StoreDataForProductPage;
  rating: number;
  reviewCount: number;
  reviewsData?: ProductReviewData[];
  soldCount?: number;
  slug: string;
}

export type ImageData = {
  id?: string;
  url: string;
};

export interface StoreSettingsFormData {
  storeName: string;
  slug: string;
  description: string;
  location: string;
  contactPhone: string;
  contactEmail: string;
  latitude: number | null;
  longitude: number | null;
  // logoUrl dan bannerUrl akan dikelola oleh state upload terpisah & current...Url
}

export interface UploadingImageFile {
  id: string; // unik per file, misal file.name + timestamp
  file: File;
  isUploading: boolean;
  error?: string;
  tempPreviewUrl?: string; // URL sementara dari URL.createObjectURL()
  // Tidak perlu 'url' di sini karena URL final akan disimpan di currentLogoUrl/currentBannerUrl
}

export interface SellerInfoForProductList {
  id: string;
  name: string;
  logoUrl: string | null;
  followerCount?: number;
  storeSlug?: string | null;
}

export interface ProductListItemData {
  // Ganti nama jika ProductData dipakai untuk detail
  id: string;
  title: string;
  slug: string;
  price: number;
  images: { id: string; url: string }[];
  category: string;
  condition: string; // Atau import enum Condition jika dipakai di frontend
  sellerInfo: SellerInfoForProductList;
}

export interface ProductListItemDataForSeller {
  id: string;
  title: string;
  images: { url: string }[];
  price: number;
  stock: number;
  condition: string;
  isPublished: boolean;
  isSold: boolean;
  createdAt: string;
  views?: number;
}

export * from "./partner";
export * from "./product";
