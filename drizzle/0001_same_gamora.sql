CREATE TABLE "ticket_type_options" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticket_type_id" integer NOT NULL,
	"kind" varchar(20) DEFAULT 'non_consumable' NOT NULL,
	"expires_at" timestamp,
	"group_size" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ticket_type_options_ticket_type_id_unique" UNIQUE("ticket_type_id")
);
--> statement-breakpoint
ALTER TABLE "ticket_type_options" ADD CONSTRAINT "ticket_type_options_ticket_type_id_ticket_types_id_fk" FOREIGN KEY ("ticket_type_id") REFERENCES "public"."ticket_types"("id") ON DELETE cascade ON UPDATE no action;