CREATE TABLE "saas_notification_states" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "tenant_id" uuid NOT NULL REFERENCES "saas_tenants"("id"),
  "user_id" text NOT NULL,
  "event_key" text NOT NULL,
  "read_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_notification_read_once" ON "saas_notification_states"("tenant_id", "user_id", "event_key");
--> statement-breakpoint
CREATE INDEX "saas_notification_state_user" ON "saas_notification_states"("tenant_id", "user_id");
--> statement-breakpoint
CREATE TABLE "saas_notification_preferences" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "tenant_id" uuid NOT NULL REFERENCES "saas_tenants"("id"),
  "user_id" text NOT NULL,
  "category" text NOT NULL,
  "enabled" boolean DEFAULT true NOT NULL,
  CONSTRAINT "saas_notification_preference_category" CHECK ("category" in ('operations','insights','reports'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "saas_notification_preference_once" ON "saas_notification_preferences"("tenant_id", "user_id", "category");
