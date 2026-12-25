CREATE TYPE "public"."cost_kind" AS ENUM('feed', 'vet', 'other');--> statement-breakpoint
CREATE TYPE "public"."delivery_way" AS ENUM('pickup', 'delivery');--> statement-breakpoint
CREATE TABLE "costs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "cost_kind" NOT NULL,
	"amount" integer NOT NULL,
	"spent_on" date NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "costs_amount_check" CHECK ("costs"."amount" > 0)
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "advance" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_way" "delivery_way";--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "deliver_on" date;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "city_ur" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_price_check" CHECK ("orders"."price" >= 0);--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_advance_check" CHECK ("orders"."advance" >= 0);--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_quantity_check" CHECK ("orders"."quantity" >= 1);--> statement-breakpoint
ALTER TABLE "pairs" ADD CONSTRAINT "pairs_price_check" CHECK ("pairs"."price" > 0);--> statement-breakpoint
ALTER TABLE "rabbits" ADD CONSTRAINT "rabbits_price_check" CHECK ("rabbits"."price" > 0);--> statement-breakpoint
ALTER TABLE "rabbits" ADD CONSTRAINT "rabbits_sale_price_check" CHECK ("rabbits"."sale_price" is null or ("rabbits"."price" is not null and "rabbits"."sale_price" > 0 and "rabbits"."sale_price" < "rabbits"."price"));--> statement-breakpoint
ALTER TABLE "rabbits" ADD CONSTRAINT "rabbits_sold_price_check" CHECK ("rabbits"."sold_price" >= 0);--> statement-breakpoint
ALTER TABLE "rabbits" ADD CONSTRAINT "rabbits_quantity_check" CHECK ("rabbits"."quantity" >= 0);--> statement-breakpoint
ALTER TABLE "rabbits" ADD CONSTRAINT "rabbits_in_shop_check" CHECK ("rabbits"."status" not in ('for_sale', 'reserved') or ("rabbits"."price" is not null and "rabbits"."quantity" > 0));