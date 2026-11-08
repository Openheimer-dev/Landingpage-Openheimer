ALTER TABLE "openpage_clients" ADD COLUMN IF NOT EXISTS "country_code" text DEFAULT 'BR' NOT NULL;--> statement-breakpoint
ALTER TABLE "openpage_clients" ADD COLUMN IF NOT EXISTS "preferred_locale" text DEFAULT 'pt-br' NOT NULL;
