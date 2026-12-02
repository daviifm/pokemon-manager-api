-- CreateEnum
CREATE TYPE "TrainerRole" AS ENUM ('TRAINER', 'GYM_LEADER');

-- AlterTable
ALTER TABLE "trainers" ADD COLUMN     "password_hash" VARCHAR(255),
ADD COLUMN     "role" "TrainerRole" NOT NULL DEFAULT 'TRAINER';
