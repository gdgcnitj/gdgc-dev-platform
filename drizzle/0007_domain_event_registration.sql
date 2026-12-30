CREATE TABLE "domain_event_registration" (
	"id" text PRIMARY KEY NOT NULL,
	"event_id" text NOT NULL,
	"domain_id" text NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"roll_number" text NOT NULL,
	"branch" text NOT NULL,
	"year" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "domain_event_registration_event_domain_email_unique" UNIQUE("event_id","domain_id","email"),
	CONSTRAINT "domain_event_registration_event_domain_roll_unique" UNIQUE("event_id","domain_id","roll_number")
);
--> statement-breakpoint
CREATE INDEX "domain_event_registration_event_email_lookup" ON "domain_event_registration" USING btree ("event_id","email");--> statement-breakpoint
CREATE INDEX "domain_event_registration_event_roll_lookup" ON "domain_event_registration" USING btree ("event_id","roll_number");--> statement-breakpoint
CREATE INDEX "domain_event_registration_event_domain_lookup" ON "domain_event_registration" USING btree ("event_id","domain_id","created_at");