-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "calendar" TEXT NOT NULL DEFAULT 'personal',
ADD COLUMN     "endsAt" TIMESTAMP(3);
