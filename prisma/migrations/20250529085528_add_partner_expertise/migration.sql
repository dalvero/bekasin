-- AlterTable
ALTER TABLE "Partner" ADD COLUMN     "expertise" TEXT[] DEFAULT ARRAY[]::TEXT[];
