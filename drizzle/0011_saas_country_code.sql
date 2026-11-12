ALTER TABLE "saas_tenants" ADD COLUMN "country_code" text;
--> statement-breakpoint
UPDATE "saas_tenants" AS tenant SET "country_code" = COALESCE(NULLIF(UPPER(client."country_code"), ''), 'BR')
FROM "openpage_clients" AS client WHERE tenant."client_id" = client."id";
--> statement-breakpoint
UPDATE "saas_tenants" SET "country_code" = 'BR' WHERE "country_code" IS NULL;
--> statement-breakpoint
ALTER TABLE "saas_tenants" ALTER COLUMN "country_code" SET DEFAULT 'BR';
--> statement-breakpoint
ALTER TABLE "saas_tenants" ALTER COLUMN "country_code" SET NOT NULL;
