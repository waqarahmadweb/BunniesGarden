ALTER TABLE "litters" ADD COLUMN "mother_id" uuid;--> statement-breakpoint
ALTER TABLE "litters" ADD COLUMN "father_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "price" integer;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "admin_note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "rabbits" ADD COLUMN "mother_id" uuid;--> statement-breakpoint
ALTER TABLE "rabbits" ADD COLUMN "father_id" uuid;--> statement-breakpoint
ALTER TABLE "rabbits" ADD COLUMN "sold_on" date;--> statement-breakpoint
ALTER TABLE "rabbits" ADD COLUMN "sold_price" integer;--> statement-breakpoint
ALTER TABLE "litters" ADD CONSTRAINT "litters_mother_id_rabbits_id_fk" FOREIGN KEY ("mother_id") REFERENCES "public"."rabbits"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "litters" ADD CONSTRAINT "litters_father_id_rabbits_id_fk" FOREIGN KEY ("father_id") REFERENCES "public"."rabbits"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rabbits" ADD CONSTRAINT "rabbits_mother_id_rabbits_id_fk" FOREIGN KEY ("mother_id") REFERENCES "public"."rabbits"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rabbits" ADD CONSTRAINT "rabbits_father_id_rabbits_id_fk" FOREIGN KEY ("father_id") REFERENCES "public"."rabbits"("id") ON DELETE set null ON UPDATE no action;