import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_clients_language" AS ENUM('en', 'ar', 'fr');
  CREATE TYPE "public"."enum_submittals_history_status" AS ENUM('preparing', 'submitted', 'underReview', 'returned');
  CREATE TYPE "public"."enum_submittals_history_code" AS ENUM('A', 'B', 'C', 'D');
  CREATE TYPE "public"."enum_submittals_kind" AS ENUM('materials', 'shopDrawings', 'calculations', 'methodStatements', 'samples', 'asBuilt', 'omManuals');
  CREATE TYPE "public"."enum_submittals_discipline" AS ENUM('HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES');
  CREATE TYPE "public"."enum_submittals_status" AS ENUM('preparing', 'submitted', 'underReview', 'returned');
  CREATE TYPE "public"."enum_submittals_code" AS ENUM('A', 'B', 'C', 'D');
  CREATE TABLE "submittals_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"at" timestamp(3) with time zone,
  	"status" "enum_submittals_history_status",
  	"code" "enum_submittals_history_code",
  	"revision" numeric
  );
  
  CREATE TABLE "submittals" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"project_id" integer NOT NULL,
  	"kind" "enum_submittals_kind" DEFAULT 'materials' NOT NULL,
  	"discipline" "enum_submittals_discipline",
  	"revision" numeric DEFAULT 0,
  	"status" "enum_submittals_status" DEFAULT 'preparing' NOT NULL,
  	"code" "enum_submittals_code",
  	"submitted_on" timestamp(3) with time zone,
  	"due_on" timestamp(3) with time zone,
  	"returned_on" timestamp(3) with time zone,
  	"comments" varchar,
  	"visible_to_client" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "submittals_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"client_files_id" integer
  );
  
  ALTER TABLE "clients" ADD COLUMN "language" "enum_clients_language" DEFAULT 'en';
  ALTER TABLE "clients" ADD COLUMN "notifications" boolean DEFAULT true;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "submittals_id" integer;
  ALTER TABLE "submittals_history" ADD CONSTRAINT "submittals_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."submittals"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "submittals" ADD CONSTRAINT "submittals_project_id_client_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."client_projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submittals_rels" ADD CONSTRAINT "submittals_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."submittals"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "submittals_rels" ADD CONSTRAINT "submittals_rels_client_files_fk" FOREIGN KEY ("client_files_id") REFERENCES "public"."client_files"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "submittals_history_order_idx" ON "submittals_history" USING btree ("_order");
  CREATE INDEX "submittals_history_parent_id_idx" ON "submittals_history" USING btree ("_parent_id");
  CREATE INDEX "submittals_project_idx" ON "submittals" USING btree ("project_id");
  CREATE INDEX "submittals_updated_at_idx" ON "submittals" USING btree ("updated_at");
  CREATE INDEX "submittals_created_at_idx" ON "submittals" USING btree ("created_at");
  CREATE INDEX "submittals_rels_order_idx" ON "submittals_rels" USING btree ("order");
  CREATE INDEX "submittals_rels_parent_idx" ON "submittals_rels" USING btree ("parent_id");
  CREATE INDEX "submittals_rels_path_idx" ON "submittals_rels" USING btree ("path");
  CREATE INDEX "submittals_rels_client_files_id_idx" ON "submittals_rels" USING btree ("client_files_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_submittals_fk" FOREIGN KEY ("submittals_id") REFERENCES "public"."submittals"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_submittals_id_idx" ON "payload_locked_documents_rels" USING btree ("submittals_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "submittals_history" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "submittals" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "submittals_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "submittals_history" CASCADE;
  DROP TABLE "submittals" CASCADE;
  DROP TABLE "submittals_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_submittals_fk";
  
  DROP INDEX "payload_locked_documents_rels_submittals_id_idx";
  ALTER TABLE "clients" DROP COLUMN "language";
  ALTER TABLE "clients" DROP COLUMN "notifications";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "submittals_id";
  DROP TYPE "public"."enum_clients_language";
  DROP TYPE "public"."enum_submittals_history_status";
  DROP TYPE "public"."enum_submittals_history_code";
  DROP TYPE "public"."enum_submittals_kind";
  DROP TYPE "public"."enum_submittals_discipline";
  DROP TYPE "public"."enum_submittals_status";
  DROP TYPE "public"."enum_submittals_code";`)
}
