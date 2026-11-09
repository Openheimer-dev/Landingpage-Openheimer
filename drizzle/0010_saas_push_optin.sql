CREATE TABLE "saas_push_deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"report_id" uuid NOT NULL,
	"subscription_id" uuid NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"sent_at" timestamp with time zone,
	CONSTRAINT "saas_push_delivery_status" CHECK ("saas_push_deliveries"."status" in ('pending','sent','failed','expired'))
);
--> statement-breakpoint
CREATE TABLE "saas_push_subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"endpoint" text NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"morning" boolean DEFAULT false NOT NULL,
	"evening" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_push_report_device" ON "saas_push_deliveries" USING btree ("report_id","subscription_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_push_device_user" ON "saas_push_subscriptions" USING btree ("tenant_id","user_id","endpoint");
--> statement-breakpoint
CREATE INDEX "saas_push_tenant" ON "saas_push_subscriptions" USING btree ("tenant_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_reports_id_tenant" ON "saas_operational_reports" USING btree ("id","tenant_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_push_id_tenant" ON "saas_push_subscriptions" USING btree ("id","tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_push_deliveries" ADD CONSTRAINT "saas_push_deliveries_tenant_id_saas_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."saas_tenants"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "saas_push_deliveries" ADD CONSTRAINT "saas_push_deliveries_report_id_saas_operational_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."saas_operational_reports"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "saas_push_deliveries" ADD CONSTRAINT "saas_push_deliveries_subscription_id_saas_push_subscriptions_id_fk" FOREIGN KEY ("subscription_id") REFERENCES "public"."saas_push_subscriptions"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "saas_push_subscriptions" ADD CONSTRAINT "saas_push_subscriptions_tenant_id_saas_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."saas_tenants"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "saas_push_deliveries" ADD CONSTRAINT "saas_push_report_owner" FOREIGN KEY ("report_id","tenant_id") REFERENCES "public"."saas_operational_reports"("id","tenant_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "saas_push_deliveries" ADD CONSTRAINT "saas_push_subscription_owner" FOREIGN KEY ("subscription_id","tenant_id") REFERENCES "public"."saas_push_subscriptions"("id","tenant_id") ON DELETE no action ON UPDATE no action;
