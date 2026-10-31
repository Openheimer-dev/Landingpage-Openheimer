ALTER TABLE "openpage_projects" ADD COLUMN "special_delivery_included" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "openpage_projects" ADD COLUMN "special_delivery_status" text DEFAULT 'not_started' NOT NULL;--> statement-breakpoint
ALTER TABLE "openpage_projects" ADD COLUMN "special_delivery_notes" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "openpage_invitations" ADD COLUMN "status" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "openpage_invitations" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "openpage_invitations" ADD COLUMN "sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "openpage_invitations" ADD COLUMN "delivery_error" text;
