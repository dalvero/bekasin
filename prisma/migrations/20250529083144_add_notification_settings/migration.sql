/*
  Warnings:

  - You are about to drop the column `adminNotes` on the `Partner` table. All the data in the column will be lost.
  - You are about to drop the column `contactEmail` on the `Partner` table. All the data in the column will be lost.
  - You are about to drop the column `contactPhone` on the `Partner` table. All the data in the column will be lost.
  - You are about to drop the column `expertise` on the `Partner` table. All the data in the column will be lost.
  - Added the required column `address` to the `Partner` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `Partner` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phoneNumber` to the `Partner` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Partner_businessName_idx";

-- DropIndex
DROP INDEX "Partner_latitude_longitude_idx";

-- DropIndex
DROP INDEX "Partner_status_idx";

-- Create NotificationSettings table
CREATE TABLE "NotificationSettings" (
    "id" TEXT NOT NULL,
    "partnerId" TEXT NOT NULL,
    "newMessage" BOOLEAN NOT NULL DEFAULT true,
    "orderUpdates" BOOLEAN NOT NULL DEFAULT true,
    "marketingEmails" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationSettings_pkey" PRIMARY KEY ("id")
);

-- Add new columns with defaults
ALTER TABLE "Partner" ADD COLUMN "address" TEXT;
ALTER TABLE "Partner" ADD COLUMN "email" TEXT;
ALTER TABLE "Partner" ADD COLUMN "phoneNumber" TEXT;
ALTER TABLE "Partner" ADD COLUMN "image" TEXT;

-- Update existing data
UPDATE "Partner"
SET "email" = COALESCE("contactEmail", 'no-email@example.com'),
    "phoneNumber" = COALESCE("contactPhone", '-'),
    "address" = COALESCE("location", '-');

-- Make columns required after setting defaults
ALTER TABLE "Partner" ALTER COLUMN "address" SET NOT NULL;
ALTER TABLE "Partner" ALTER COLUMN "email" SET NOT NULL;
ALTER TABLE "Partner" ALTER COLUMN "phoneNumber" SET NOT NULL;

-- Drop old columns
ALTER TABLE "Partner" DROP COLUMN "adminNotes",
                      DROP COLUMN "contactEmail",
                      DROP COLUMN "contactPhone",
                      DROP COLUMN "expertise";

-- Create indexes
CREATE UNIQUE INDEX "NotificationSettings_partnerId_key" ON "NotificationSettings"("partnerId");
CREATE INDEX "NotificationSettings_partnerId_idx" ON "NotificationSettings"("partnerId");

-- Add foreign key
ALTER TABLE "NotificationSettings" ADD CONSTRAINT "NotificationSettings_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "_PartnerToReview" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PartnerToReview_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_PartnerToReview_B_index" ON "_PartnerToReview"("B");

-- CreateIndex
CREATE INDEX "Partner_userId_idx" ON "Partner"("userId");

-- AddForeignKey
ALTER TABLE "_PartnerToReview" ADD CONSTRAINT "_PartnerToReview_A_fkey" FOREIGN KEY ("A") REFERENCES "Partner"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PartnerToReview" ADD CONSTRAINT "_PartnerToReview_B_fkey" FOREIGN KEY ("B") REFERENCES "Review"("id") ON DELETE CASCADE ON UPDATE CASCADE;
