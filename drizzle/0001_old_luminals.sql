CREATE TABLE "openpage_invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"accepted_at" timestamp with time zone,
	CONSTRAINT "openpage_invitations_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "openpage_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"description" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"due_date" date,
	"reported_at" timestamp with time zone,
	"confirmed_at" timestamp with time zone,
	"confirmed_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "openpage_payment_amount" CHECK ("openpage_payments"."amount_cents" > 0),
	CONSTRAINT "openpage_payment_status" CHECK ("openpage_payments"."status" IN ('pending','awaiting_review','confirmed')),
	CONSTRAINT "openpage_payment_confirmation" CHECK ("openpage_payments"."status" <> 'confirmed' OR ("openpage_payments"."confirmed_at" IS NOT NULL AND "openpage_payments"."confirmed_by" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "openpage_ticket_replies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_id" uuid NOT NULL,
	"author_id" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "openpage_tickets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"subject" text NOT NULL,
	"body" text NOT NULL,
	"category" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "openpage_ticket_status" CHECK ("openpage_tickets"."status" IN ('open','reviewing','in_progress','awaiting_reply','resolved')),
	CONSTRAINT "openpage_ticket_category" CHECK ("openpage_tickets"."category" IN ('maintenance','fix','update','question'))
);
--> statement-breakpoint
ALTER TABLE "openpage_projects" ADD COLUMN "start_date" date;--> statement-breakpoint
ALTER TABLE "openpage_updates" ADD COLUMN "step_id" uuid;--> statement-breakpoint
ALTER TABLE "openpage_updates" ADD COLUMN "link_url" text;--> statement-breakpoint
ALTER TABLE "openpage_invitations" ADD CONSTRAINT "openpage_invitations_client_id_openpage_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."openpage_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "openpage_payments" ADD CONSTRAINT "openpage_payments_client_id_openpage_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."openpage_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "openpage_ticket_replies" ADD CONSTRAINT "openpage_ticket_replies_ticket_id_openpage_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."openpage_tickets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "openpage_tickets" ADD CONSTRAINT "openpage_tickets_client_id_openpage_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."openpage_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "openpage_payment_client" ON "openpage_payments" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "openpage_reply_ticket" ON "openpage_ticket_replies" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX "openpage_ticket_client" ON "openpage_tickets" USING btree ("client_id");--> statement-breakpoint
ALTER TABLE "openpage_updates" ADD CONSTRAINT "openpage_updates_step_id_openpage_steps_id_fk" FOREIGN KEY ("step_id") REFERENCES "public"."openpage_steps"("id") ON DELETE no action ON UPDATE no action;