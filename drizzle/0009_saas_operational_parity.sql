CREATE TABLE "saas_financial_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"request_id" uuid NOT NULL,
	"direction" text NOT NULL,
	"description" text NOT NULL,
	"category" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"currency" text NOT NULL,
	"day" date NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"payment_method" text DEFAULT 'manual' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"supplier" text DEFAULT '' NOT NULL,
	"appointment_id" uuid,
	"actor_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saas_finance_amount" CHECK ("saas_financial_entries"."amount_cents" > 0),
	CONSTRAINT "saas_finance_direction" CHECK ("saas_financial_entries"."direction" in ('income','expense')),
	CONSTRAINT "saas_finance_status" CHECK ("saas_financial_entries"."status" in ('pending','settled','void'))
);
--> statement-breakpoint
CREATE TABLE "saas_marketing_consents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"given" boolean DEFAULT false NOT NULL,
	"evidence" text NOT NULL,
	"actor_id" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saas_operational_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"payload" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saas_report_kind" CHECK ("saas_operational_reports"."kind" in ('briefing','closing'))
);
--> statement-breakpoint
CREATE TABLE "saas_professional_shifts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"professional_id" uuid NOT NULL,
	"weekday" integer NOT NULL,
	"start_minute" integer NOT NULL,
	"end_minute" integer NOT NULL,
	"lunch_start" integer,
	"lunch_end" integer,
	"off" boolean DEFAULT false NOT NULL,
	CONSTRAINT "saas_shift_range" CHECK ("saas_professional_shifts"."weekday" between 0 and 6 and "saas_professional_shifts"."start_minute" >= 0 and "saas_professional_shifts"."end_minute" <= 1440 and "saas_professional_shifts"."start_minute" < "saas_professional_shifts"."end_minute"),
	CONSTRAINT "saas_shift_lunch" CHECK (("saas_professional_shifts"."lunch_start" is null and "saas_professional_shifts"."lunch_end" is null) or ("saas_professional_shifts"."lunch_start" is not null and "saas_professional_shifts"."lunch_end" is not null and "saas_professional_shifts"."lunch_start" >= "saas_professional_shifts"."start_minute" and "saas_professional_shifts"."lunch_end" <= "saas_professional_shifts"."end_minute" and "saas_professional_shifts"."lunch_start" < "saas_professional_shifts"."lunch_end"))
);
--> statement-breakpoint
CREATE TABLE "saas_schedule_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"professional_id" uuid,
	"day" date NOT NULL,
	"start_minute" integer DEFAULT 0 NOT NULL,
	"end_minute" integer DEFAULT 1440 NOT NULL,
	"reason" text DEFAULT '' NOT NULL,
	CONSTRAINT "saas_block_range" CHECK ("saas_schedule_blocks"."start_minute" >= 0 and "saas_schedule_blocks"."end_minute" <= 1440 and "saas_schedule_blocks"."start_minute" < "saas_schedule_blocks"."end_minute")
);
--> statement-breakpoint
CREATE TABLE "saas_waitlist" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"professional_id" uuid,
	"day" date NOT NULL,
	"status" text DEFAULT 'waiting' NOT NULL,
	"appointment_id" uuid,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saas_waitlist_status" CHECK ("saas_waitlist"."status" in ('waiting','offered','confirmed','cancelled','expired'))
);
--> statement-breakpoint
ALTER TABLE "saas_financial_entries" ADD CONSTRAINT "saas_financial_entries_tenant_id_saas_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."saas_tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_financial_entries" ADD CONSTRAINT "saas_financial_entries_appointment_id_saas_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."saas_appointments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_marketing_consents" ADD CONSTRAINT "saas_marketing_consents_tenant_id_saas_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."saas_tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_marketing_consents" ADD CONSTRAINT "saas_marketing_consents_customer_id_saas_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."saas_customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_operational_reports" ADD CONSTRAINT "saas_operational_reports_tenant_id_saas_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."saas_tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_professional_shifts" ADD CONSTRAINT "saas_professional_shifts_tenant_id_saas_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."saas_tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_professional_shifts" ADD CONSTRAINT "saas_professional_shifts_professional_id_saas_professionals_id_fk" FOREIGN KEY ("professional_id") REFERENCES "public"."saas_professionals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_schedule_blocks" ADD CONSTRAINT "saas_schedule_blocks_tenant_id_saas_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."saas_tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_schedule_blocks" ADD CONSTRAINT "saas_schedule_blocks_professional_id_saas_professionals_id_fk" FOREIGN KEY ("professional_id") REFERENCES "public"."saas_professionals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_tenant_id_saas_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."saas_tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_customer_id_saas_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."saas_customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_service_id_saas_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."saas_services"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_professional_id_saas_professionals_id_fk" FOREIGN KEY ("professional_id") REFERENCES "public"."saas_professionals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_appointment_id_saas_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."saas_appointments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "saas_finance_request" ON "saas_financial_entries" USING btree ("tenant_id","request_id");--> statement-breakpoint
CREATE INDEX "saas_finance_day" ON "saas_financial_entries" USING btree ("tenant_id","day");--> statement-breakpoint
CREATE UNIQUE INDEX "saas_customer_consent" ON "saas_marketing_consents" USING btree ("tenant_id","customer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "saas_report_day_kind" ON "saas_operational_reports" USING btree ("tenant_id","day","kind");--> statement-breakpoint
CREATE UNIQUE INDEX "saas_shift_day" ON "saas_professional_shifts" USING btree ("tenant_id","professional_id","weekday");--> statement-breakpoint
CREATE INDEX "saas_block_day" ON "saas_schedule_blocks" USING btree ("tenant_id","day");--> statement-breakpoint
CREATE INDEX "saas_waitlist_day" ON "saas_waitlist" USING btree ("tenant_id","day");
--> statement-breakpoint
ALTER TABLE "saas_appointments" ADD COLUMN "buffer_minutes" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "saas_appointments" ADD COLUMN "hold_expires_at" timestamp with time zone;
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_professionals_id_tenant" ON "saas_professionals" ("id", "tenant_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_customers_id_tenant" ON "saas_customers" ("id", "tenant_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_services_id_tenant" ON "saas_services" ("id", "tenant_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_appointments_id_tenant" ON "saas_appointments" ("id", "tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_professional_shifts" ADD CONSTRAINT "saas_professional_shifts_professional_id_owner" FOREIGN KEY ("professional_id","tenant_id") REFERENCES "saas_professionals"("id","tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_schedule_blocks" ADD CONSTRAINT "saas_schedule_blocks_professional_id_owner" FOREIGN KEY ("professional_id","tenant_id") REFERENCES "saas_professionals"("id","tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_marketing_consents" ADD CONSTRAINT "saas_marketing_consents_customer_id_owner" FOREIGN KEY ("customer_id","tenant_id") REFERENCES "saas_customers"("id","tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_financial_entries" ADD CONSTRAINT "saas_financial_entries_appointment_id_owner" FOREIGN KEY ("appointment_id","tenant_id") REFERENCES "saas_appointments"("id","tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_customer_id_owner" FOREIGN KEY ("customer_id","tenant_id") REFERENCES "saas_customers"("id","tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_professional_id_owner" FOREIGN KEY ("professional_id","tenant_id") REFERENCES "saas_professionals"("id","tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_service_id_owner" FOREIGN KEY ("service_id","tenant_id") REFERENCES "saas_services"("id","tenant_id");
--> statement-breakpoint
ALTER TABLE "saas_waitlist" ADD CONSTRAINT "saas_waitlist_appointment_id_owner" FOREIGN KEY ("appointment_id","tenant_id") REFERENCES "saas_appointments"("id","tenant_id");
