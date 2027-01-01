ALTER TABLE "cases" RENAME COLUMN "createdBy" TO "created_by";--> statement-breakpoint
ALTER TABLE "cases" ALTER COLUMN "organization_id" SET DATA TYPE text;