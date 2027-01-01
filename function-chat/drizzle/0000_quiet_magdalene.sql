CREATE TABLE IF NOT EXISTS "case_entities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid NOT NULL,
	"title" text NOT NULL,
	"importance" text,
	"entity_type" text,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "case_entity_relations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid NOT NULL,
	"source_entity_id" uuid NOT NULL,
	"target_entity_id" uuid NOT NULL,
	"relation_type" text NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "case_timeline" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "case_timeline_case_id_unique" UNIQUE("case_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "case_timeline_event_references" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" uuid NOT NULL,
	"file_id" uuid NOT NULL,
	"file_name" text NOT NULL,
	"page_number" integer
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "case_timeline_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"timeline_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"shared_with_org" boolean DEFAULT false,
	"organization_id" uuid NOT NULL,
	"abstract" text,
	"executive_summary" text,
	"key_findings" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "entity_file_references" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_entity_id" uuid NOT NULL,
	"file_id" uuid NOT NULL,
	"file_name" text NOT NULL,
	"page_number" integer
);
--> statement-breakpoint
ALTER TABLE "case_entities" ADD CONSTRAINT "case_entities_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_entity_relations" ADD CONSTRAINT "case_entity_relations_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_entity_relations" ADD CONSTRAINT "case_entity_relations_source_entity_id_case_entities_id_fk" FOREIGN KEY ("source_entity_id") REFERENCES "public"."case_entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_entity_relations" ADD CONSTRAINT "case_entity_relations_target_entity_id_case_entities_id_fk" FOREIGN KEY ("target_entity_id") REFERENCES "public"."case_entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_timeline" ADD CONSTRAINT "case_timeline_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_timeline_event_references" ADD CONSTRAINT "case_timeline_event_references_event_id_case_timeline_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."case_timeline_events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_timeline_events" ADD CONSTRAINT "case_timeline_events_timeline_id_case_timeline_id_fk" FOREIGN KEY ("timeline_id") REFERENCES "public"."case_timeline"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entity_file_references" ADD CONSTRAINT "entity_file_references_case_entity_id_case_entities_id_fk" FOREIGN KEY ("case_entity_id") REFERENCES "public"."case_entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_case_entities_case_id" ON "case_entities" USING btree ("case_id");--> statement-breakpoint
CREATE INDEX "idx_case_entity_relations_source_id" ON "case_entity_relations" USING btree ("source_entity_id");--> statement-breakpoint
CREATE INDEX "idx_case_entity_relations_target_id" ON "case_entity_relations" USING btree ("target_entity_id");--> statement-breakpoint
CREATE INDEX "idx_case_entity_relations_case_id" ON "case_entity_relations" USING btree ("case_id");--> statement-breakpoint
CREATE INDEX "idx_case_timeline_case_id" ON "case_timeline" USING btree ("case_id");--> statement-breakpoint
CREATE INDEX "idx_case_event_references_event_id" ON "case_timeline_event_references" USING btree ("event_id");--> statement-breakpoint
CREATE INDEX "idx_case_event_references_file_id" ON "case_timeline_event_references" USING btree ("file_id");--> statement-breakpoint
CREATE INDEX "idx_case_timeline_events_timeline_id" ON "case_timeline_events" USING btree ("timeline_id");--> statement-breakpoint
CREATE INDEX "idx_cases_organization_id" ON "cases" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "idx_entity_file_references_entity_id" ON "entity_file_references" USING btree ("case_entity_id");--> statement-breakpoint
CREATE INDEX "idx_entity_file_references_file_id" ON "entity_file_references" USING btree ("file_id");