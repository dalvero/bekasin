// types/next-auth.d.ts
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import NextAuth from "next-auth";
import { SellerApplicationStatus, Prisma } from "@prisma/client";
import "next-auth";

declare module "next-auth" {
  /**
   * Extend the built-in session types
   */
  interface Session {
    user: {
      id: string;
      role: string;
      email?: string | null;
      name?: string | null;
      image?: string | null;
      sellerApplicationStatus: SellerApplicationStatus | null;
    };
  }

  /**
   * Extend the built-in user types
   */
  interface User {
    id: string;
    email: string | null;
    name: string | null;
    image?: string | null;
    role?: string;
    sellerApplicationStatus: SellerApplicationStatus | null;
    emailVerified: Date | null;
    bio: string | null;
    phoneNumber: string | null;
    sellerApplicationData: Prisma.JsonValue | null;
    sellerApplicationNotes: string | null;
    sellerApplicationReviewedAt: Date | null;
    sellerApplicationReviewerId: string | null;
    createdAt: Date;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    sellerApplicationStatus: SellerApplicationStatus | null;
  }
}
