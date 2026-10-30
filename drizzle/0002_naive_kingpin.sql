CREATE TABLE "openpage_conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"status" text DEFAULT 'ai_active' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "openpage_conversations_client_id_unique" UNIQUE("client_id"),
	CONSTRAINT "openpage_chat_status" CHECK ("openpage_conversations"."status" IN ('ai_active','waiting_for_owner','owner_active','resolved'))
);
--> statement-breakpoint
CREATE TABLE "openpage_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"project_id" uuid,
	"title" text NOT NULL,
	"category" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"filename" text NOT NULL,
	"mime" text NOT NULL,
	"size" integer NOT NULL,
	"content" "bytea" NOT NULL,
	"uploaded_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"removed_at" timestamp with time zone,
	CONSTRAINT "openpage_document_size" CHECK ("openpage_documents"."size">0 AND "openpage_documents"."size"<=2097152)
);
--> statement-breakpoint
CREATE TABLE "openpage_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conversation_id" uuid NOT NULL,
	"author" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "openpage_message_author" CHECK ("openpage_messages"."author" IN ('client','assistant','owner'))
);
--> statement-breakpoint
ALTER TABLE "openpage_conversations" ADD CONSTRAINT "openpage_conversations_client_id_openpage_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."openpage_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "openpage_documents" ADD CONSTRAINT "openpage_documents_client_id_openpage_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."openpage_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "openpage_documents" ADD CONSTRAINT "openpage_documents_project_id_openpage_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."openpage_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "openpage_messages" ADD CONSTRAINT "openpage_messages_conversation_id_openpage_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."openpage_conversations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "openpage_document_client" ON "openpage_documents" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "openpage_message_thread" ON "openpage_messages" USING btree ("conversation_id","created_at");