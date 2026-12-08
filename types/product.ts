export interface SellerReview {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  images?: string[];
  response?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductCatalogItem {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: { id: string; url: string }[];
  category?: string;
  condition?: string;
  locationCity?: string | null;
  locationProvince?: string | null;
  sellerInfo?: {
    id?: string;
    name: string;
    logoUrl?: string | null;
    storeSlug?: string | null;
  };
  storeId?: string;
  storeName?: string;
  storeImage?: string;
}

export interface WishlistItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  stock: number;
  addedAt: string;
}
