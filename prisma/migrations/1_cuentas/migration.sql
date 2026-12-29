-- DropIndex
DROP INDEX "Task_name_key";

-- DropIndex
DROP INDEX "WorkoutRoutine_name_key";

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);

-- Los datos anteriores a las cuentas quedan a nombre de un usuario sin contraseña.
-- Se pasan a una cuenta real con: npm run db:reclamar -- correo@ejemplo.com
ALTER TABLE "Task" ADD COLUMN "userId" TEXT;
ALTER TABLE "Event" ADD COLUMN "userId" TEXT;
ALTER TABLE "WorkoutRoutine" ADD COLUMN "userId" TEXT;

INSERT INTO "User" ("id", "email", "name")
SELECT 'datos-anteriores', 'datos-anteriores@syncro.invalid', 'Datos anteriores'
WHERE EXISTS (SELECT 1 FROM "Task") OR EXISTS (SELECT 1 FROM "Event") OR EXISTS (SELECT 1 FROM "WorkoutRoutine");

UPDATE "Task" SET "userId" = 'datos-anteriores';
UPDATE "Event" SET "userId" = 'datos-anteriores';
UPDATE "WorkoutRoutine" SET "userId" = 'datos-anteriores';

ALTER TABLE "Task" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "Event" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "WorkoutRoutine" ALTER COLUMN "userId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_isDemo_createdAt_idx" ON "User"("isDemo", "createdAt");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Task_userId_name_key" ON "Task"("userId", "name");

-- CreateIndex
CREATE INDEX "Event_userId_date_idx" ON "Event"("userId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "WorkoutRoutine_userId_name_key" ON "WorkoutRoutine"("userId", "name");

-- CreateIndex
CREATE INDEX "ExerciseLog_exerciseId_date_idx" ON "ExerciseLog"("exerciseId", "date");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutRoutine" ADD CONSTRAINT "WorkoutRoutine_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

