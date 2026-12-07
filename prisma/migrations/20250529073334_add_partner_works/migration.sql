/*
  Warnings:

  - You are about to drop the column `reviewedBy` on the `Partner` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Partner" DROP CONSTRAINT "Partner_reviewedBy_fkey";

-- AlterTable
ALTER TABLE "Partner" DROP COLUMN "reviewedBy";

-- CreateTable
CREATE TABLE "PartnerWork" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "images" TEXT[],
    "category" TEXT NOT NULL,
    "tags" TEXT[],
    "partnerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PartnerWork_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PartnerWork_partnerId_idx" ON "PartnerWork"("partnerId");

-- CreateIndex
CREATE INDEX "PartnerWork_category_idx" ON "PartnerWork"("category");

-- AddForeignKey
ALTER TABLE "PartnerWork" ADD CONSTRAINT "PartnerWork_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner"("id") ON DELETE CASCADE ON UPDATE CASCADE;
