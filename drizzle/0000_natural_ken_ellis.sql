CREATE TABLE "openpage_audit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" text NOT NULL,
	"action" text NOT NULL,
	"target_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "openpage_clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"user_id" text,
	CONSTRAINT "openpage_clients_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "openpage_projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"plan" text DEFAULT 'Sob medida' NOT NULL,
	"status" text DEFAULT 'planned' NOT NULL,
	"delivery_date" date,
	"preview_url" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "openpage_steps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "openpage_updates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "openpage_projects" ADD CONSTRAINT "openpage_projects_client_id_openpage_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."openpage_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "openpage_steps" ADD CONSTRAINT "openpage_steps_project_id_openpage_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."openpage_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "openpage_updates" ADD CONSTRAINT "openpage_updates_project_id_openpage_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."openpage_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "openpage_client_email" ON "openpage_clients" USING btree ("email");--> statement-breakpoint
CREATE INDEX "openpage_project_client" ON "openpage_projects" USING btree ("client_id");--> statement-breakpoint
CREATE UNIQUE INDEX "openpage_step_position" ON "openpage_steps" USING btree ("project_id","position");