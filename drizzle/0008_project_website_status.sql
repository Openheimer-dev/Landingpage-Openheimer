ALTER TABLE "openpage_projects" ADD COLUMN IF NOT EXISTS "website_url" text;
--> statement-breakpoint
ALTER TABLE "openpage_projects" ADD COLUMN IF NOT EXISTS "website_status" text DEFAULT 'building' NOT NULL;
