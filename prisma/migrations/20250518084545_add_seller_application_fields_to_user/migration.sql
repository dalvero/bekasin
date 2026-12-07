/*
  Warnings:

  - You are about to drop the column `followerCount` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `storeBio` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `storeLogoUrl` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `storeName` on the `User` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "SellerApplicationStatus" AS ENUM ('NONE', 'PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "User" DROP COLUMN "followerCount",
DROP COLUMN "storeBio",
DROP COLUMN "storeLogoUrl",
DROP COLUMN "storeName",
ADD COLUMN     "sellerApplicationData" JSONB,
ADD COLUMN     "sellerApplicationNotes" TEXT,
ADD COLUMN     "sellerApplicationReviewedAt" TIMESTAMP(3),
ADD COLUMN     "sellerApplicationReviewerId" TEXT,
ADD COLUMN     "sellerApplicationStatus" "SellerApplicationStatus" DEFAULT 'NONE';
