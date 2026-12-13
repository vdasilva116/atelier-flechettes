CREATE TABLE "dart_game" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"players" jsonb NOT NULL,
	"start_score" integer NOT NULL,
	"double_out" boolean NOT NULL,
	"darts" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"winner" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"finished_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "dart_game" ADD CONSTRAINT "dart_game_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dart_game_user_created_idx" ON "dart_game" USING btree ("user_id","created_at");