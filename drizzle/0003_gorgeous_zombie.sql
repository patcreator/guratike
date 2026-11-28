CREATE TABLE "organizer_invites" (
	"id" serial PRIMARY KEY NOT NULL,
	"organizer_id" integer NOT NULL,
	"email" varchar(190) NOT NULL,
	"role_id" integer,
	"token" varchar(64) NOT NULL,
	"type" varchar(20) DEFAULT 'member' NOT NULL,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"invited_by_user_id" integer,
	"expires_at" timestamp NOT NULL,
	"responded_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "organizer_invites_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "organizer_member_roles" (
	"id" serial PRIMARY KEY NOT NULL,
	"member_id" integer NOT NULL,
	"role_id" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "organizer_member_roles_unique" UNIQUE("member_id","role_id")
);
--> statement-breakpoint
CREATE TABLE "organizer_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"organizer_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "organizer_members_org_user_unique" UNIQUE("organizer_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "organizer_roles" (
	"id" serial PRIMARY KEY NOT NULL,
	"organizer_id" integer NOT NULL,
	"name" varchar(60) NOT NULL,
	"permissions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "organizer_roles_org_name_unique" UNIQUE("organizer_id","name")
);
--> statement-breakpoint
ALTER TABLE "organizer_invites" ADD CONSTRAINT "organizer_invites_organizer_id_organizers_id_fk" FOREIGN KEY ("organizer_id") REFERENCES "public"."organizers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizer_invites" ADD CONSTRAINT "organizer_invites_role_id_organizer_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."organizer_roles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizer_invites" ADD CONSTRAINT "organizer_invites_invited_by_user_id_users_id_fk" FOREIGN KEY ("invited_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizer_member_roles" ADD CONSTRAINT "organizer_member_roles_member_id_organizer_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."organizer_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizer_member_roles" ADD CONSTRAINT "organizer_member_roles_role_id_organizer_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."organizer_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizer_members" ADD CONSTRAINT "organizer_members_organizer_id_organizers_id_fk" FOREIGN KEY ("organizer_id") REFERENCES "public"."organizers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizer_members" ADD CONSTRAINT "organizer_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizer_roles" ADD CONSTRAINT "organizer_roles_organizer_id_organizers_id_fk" FOREIGN KEY ("organizer_id") REFERENCES "public"."organizers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "organizer_invites_org_status_idx" ON "organizer_invites" USING btree ("organizer_id","status");--> statement-breakpoint
CREATE INDEX "organizer_members_user_idx" ON "organizer_members" USING btree ("user_id");