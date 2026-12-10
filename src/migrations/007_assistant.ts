import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "assistant_usage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"month" varchar NOT NULL,
  	"requests" numeric DEFAULT 0,
  	"input_tokens" numeric DEFAULT 0,
  	"output_tokens" numeric DEFAULT 0,
  	"cost_usd" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "assistant_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"monthly_limit_usd" numeric DEFAULT 50 NOT NULL,
  	"messages_per_visitor" numeric DEFAULT 30 NOT NULL,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "assistant_usage_id" integer;
  CREATE UNIQUE INDEX "assistant_usage_month_idx" ON "assistant_usage" USING btree ("month");
  CREATE INDEX "assistant_usage_updated_at_idx" ON "assistant_usage" USING btree ("updated_at");
  CREATE INDEX "assistant_usage_created_at_idx" ON "assistant_usage" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_assistant_usage_fk" FOREIGN KEY ("assistant_usage_id") REFERENCES "public"."assistant_usage"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_assistant_usage_id_idx" ON "payload_locked_documents_rels" USING btree ("assistant_usage_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "assistant_usage" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "assistant_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "assistant_usage" CASCADE;
  DROP TABLE "assistant_settings" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_assistant_usage_fk";
  
  DROP INDEX "payload_locked_documents_rels_assistant_usage_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "assistant_usage_id";`)
}
