// app/services/store.service.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

import axios from "axios";

export interface StoreData {
  storeOffers: any;
  sellerPhoneNumber: any;
  id: string;
  name: string;
  logo: string | null;
  followers: number;
  locationCity: string | null;
  description: string | null;
  joinDate: string;
  totalProducts: number;
  rating: number;
  totalSales: number;
  isFollowing: boolean;
  products: {
    id: string;
    name: string;
    price: number;
    image: string;
    sold: number;
    rating: number;
  }[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export const storeService = {
  async getStoreById(id: string): Promise<StoreData> {
    try {
      const response = await axios.get(`${API_URL}/stores/${id}`);
      const data = response.data;

      // Transform data jika diperlukan
      return {
        ...data,
        products: data.products.map((product: any) => ({
          ...product,
          image: product.image || "/img/default.jpg",
        })),
      };
    } catch (error) {
      console.error("Error fetching store data:", error);
      throw new Error("Gagal mengambil data toko");
    }
  },

  async followStore(id: string): Promise<{ success: boolean }> {
    try {
      const response = await axios.post(`${API_URL}/stores/${id}/follow`);
      return response.data;
    } catch (error) {
      console.error("Error following store:", error);
      throw new Error("Gagal mengikuti toko");
    }
  },

  async unfollowStore(id: string): Promise<{ success: boolean }> {
    try {
      const response = await axios.delete(`${API_URL}/stores/${id}/follow`);
      return response.data;
    } catch (error) {
      console.error("Error unfollowing store:", error);
      throw new Error("Gagal berhenti mengikuti toko");
    }
  },

  async getStoreProducts(
    id: string,
    page: number = 1,
    limit: number = 12
  ): Promise<{
    products: StoreData["products"];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await axios.get(`${API_URL}/products`, {
        params: {
          sellerId: id,
          page,
          limit,
        },
      });

      const products = response.data.products || [];
      const total = response.data.total || 0;

      return {
        products: products.map((product: any) => ({
          id: product.id,
          name: product.title,
          price: product.price,
          image: product.images[0] || "/img/default.jpg",
          sold: product.soldCount || 0,
          rating: product.rating || 0,
        })),
        total,
        hasMore: total > page * limit,
      };
    } catch (error) {
      console.error("Error fetching store products:", error);
      throw new Error("Gagal mengambil produk toko");
    }
  },
};
