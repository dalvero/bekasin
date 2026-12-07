/*
  Warnings:

  - You are about to drop the `NotificationSettings` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "NotificationSettings" DROP CONSTRAINT "NotificationSettings_partnerId_fkey";

-- AlterTable
ALTER TABLE "Partner" ADD COLUMN     "notificationSettings" JSONB DEFAULT '{"newMessage": true, "orderUpdates": true, "marketingEmails": false}';

-- DropTable
DROP TABLE "NotificationSettings";
