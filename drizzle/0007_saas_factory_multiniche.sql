-- ============================================================================
-- SAAS FACTORY MULTI-NICHO MIGRATION
-- Multi-tenant schema with strict tenant_id isolation for:
-- Barbearia, Cafeteria, Restaurante, Dentista, Clínica, Loja de Roupas
-- ============================================================================

CREATE TABLE IF NOT EXISTS "saas_tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL REFERENCES "public"."openpage_clients"("id") ON DELETE cascade ON UPDATE no action,
	"project_id" uuid REFERENCES "public"."openpage_projects"("id") ON DELETE set null ON UPDATE no action,
	"slug" text NOT NULL UNIQUE,
	"business_type" text NOT NULL,
	"trade_name" text NOT NULL,
	"tagline" text DEFAULT '' NOT NULL,
	"logo_url" text,
	"brand_theme" text DEFAULT '{"primary":"#14263D","secondary":"#2A4365","accent":"#E8D8BE","surface":"#0F1D2E","text":"#FFFFFF"}' NOT NULL,
	"timezone" text DEFAULT 'America/Sao_Paulo' NOT NULL,
	"locale" text DEFAULT 'pt-br' NOT NULL,
	"currency" text DEFAULT 'BRL' NOT NULL,
	"phone" text,
	"email" text,
	"address" text,
	"status" text DEFAULT 'building' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"activated_at" timestamp with time zone,
	CONSTRAINT "saas_tenant_status_check" CHECK ("status" IN ('draft','building','testing','active','paused','suspended','archived')),
	CONSTRAINT "saas_tenant_type_check" CHECK ("business_type" IN ('barbershop','coffee_shop','restaurant','dentist','clinic','clothing_store'))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_tenant_client" ON "saas_tenants" USING btree ("client_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_tenant_status" ON "saas_tenants" USING btree ("status");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_memberships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"user_id" text NOT NULL,
	"client_id" uuid REFERENCES "public"."openpage_clients"("id") ON DELETE cascade ON UPDATE no action,
	"role" text DEFAULT 'owner' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "saas_membership_tenant_user" ON "saas_memberships" USING btree ("tenant_id", "user_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_membership_user" ON "saas_memberships" USING btree ("user_id");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_modules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"module_key" text NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"config" text DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "saas_module_tenant_key" ON "saas_modules" USING btree ("tenant_id", "module_key");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_module_tenant" ON "saas_modules" USING btree ("tenant_id");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"price_cents" integer DEFAULT 0 NOT NULL,
	"duration_minutes" integer DEFAULT 30 NOT NULL,
	"buffer_minutes" integer DEFAULT 0 NOT NULL,
	"category" text DEFAULT 'Geral' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_service_tenant" ON "saas_services" USING btree ("tenant_id");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_professionals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"name" text NOT NULL,
	"role_title" text NOT NULL,
	"email" text,
	"phone" text,
	"photo_url" text,
	"specialties" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_prof_tenant" ON "saas_professionals" USING btree ("tenant_id");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"professional_id" uuid REFERENCES "public"."saas_professionals"("id") ON DELETE set null ON UPDATE no action,
	"service_id" uuid REFERENCES "public"."saas_services"("id") ON DELETE set null ON UPDATE no action,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"customer_email" text,
	"scheduled_at" timestamp with time zone NOT NULL,
	"duration_minutes" integer DEFAULT 30 NOT NULL,
	"total_price_cents" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'confirmed' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_appt_tenant" ON "saas_appointments" USING btree ("tenant_id", "scheduled_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_appt_prof" ON "saas_appointments" USING btree ("professional_id");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"category" text NOT NULL,
	"price_cents" integer DEFAULT 0 NOT NULL,
	"sku" text DEFAULT '' NOT NULL,
	"image_url" text,
	"is_available" boolean DEFAULT true NOT NULL,
	"options_json" text DEFAULT '[]' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_product_tenant" ON "saas_products" USING btree ("tenant_id", "category");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"product_id" uuid NOT NULL REFERENCES "public"."saas_products"("id") ON DELETE cascade ON UPDATE no action,
	"variant_type" text DEFAULT 'size_color' NOT NULL,
	"name" text NOT NULL,
	"sku" text DEFAULT '' NOT NULL,
	"price_delta_cents" integer DEFAULT 0 NOT NULL,
	"stock_quantity" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_variant_product" ON "saas_variants" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_variant_tenant" ON "saas_variants" USING btree ("tenant_id");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"order_number" serial NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"order_type" text DEFAULT 'takeout' NOT NULL,
	"table_number" text,
	"status" text DEFAULT 'received' NOT NULL,
	"items_json" text DEFAULT '[]' NOT NULL,
	"total_cents" integer DEFAULT 0 NOT NULL,
	"payment_method" text DEFAULT 'pix' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_order_tenant" ON "saas_orders" USING btree ("tenant_id", "status");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_order_created" ON "saas_orders" USING btree ("tenant_id", "created_at");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"name" text NOT NULL,
	"phone" text,
	"email" text,
	"notes" text DEFAULT '' NOT NULL,
	"total_orders_or_appointments" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_customer_tenant" ON "saas_customers" USING btree ("tenant_id");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_operating_hours" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"day_of_week" integer NOT NULL,
	"open_time" text DEFAULT '09:00' NOT NULL,
	"close_time" text DEFAULT '19:00' NOT NULL,
	"is_closed" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "saas_hours_tenant_day" ON "saas_operating_hours" USING btree ("tenant_id", "day_of_week");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "saas_audit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL REFERENCES "public"."saas_tenants"("id") ON DELETE cascade ON UPDATE no action,
	"actor_id" text NOT NULL,
	"action" text NOT NULL,
	"details" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saas_audit_tenant" ON "saas_audit" USING btree ("tenant_id", "created_at");
