CREATE TYPE "public"."case_status" AS ENUM('visible', 'hidden');--> statement-breakpoint
ALTER TABLE "cases" ADD COLUMN "status" "case_status" DEFAULT 'visible' NOT NULL;