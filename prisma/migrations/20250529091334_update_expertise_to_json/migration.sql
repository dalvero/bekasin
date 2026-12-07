/*
  Warnings:

  - The `expertise` column on the `Partner` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Partner" DROP COLUMN "expertise",
ADD COLUMN     "expertise" JSONB NOT NULL DEFAULT '[]';
