-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "imageData" BYTEA,
ADD COLUMN     "imageType" TEXT,
ADD COLUMN     "imageUpdatedAt" TIMESTAMP(3);
