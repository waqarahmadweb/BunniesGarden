ALTER TABLE "orders" ADD COLUMN "quantity" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "sold_on" date;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "manual" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "rabbits" ADD COLUMN "sale_price" integer;--> statement-breakpoint
ALTER TABLE "rabbits" ADD COLUMN "quantity" integer DEFAULT 1 NOT NULL;