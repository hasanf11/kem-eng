import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_client_projects_phases_phase" AS ENUM('concept', 'schematic', 'detailed', 'tender', 'construction', 'handover');
  CREATE TYPE "public"."enum_client_projects_phases_status" AS ENUM('pending', 'active', 'done');
  CREATE TYPE "public"."enum_client_projects_disciplines_code" AS ENUM('HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES');
  CREATE TYPE "public"."enum_client_projects_status" AS ENUM('active', 'onHold', 'completed');
  CREATE TYPE "public"."enum_client_projects_current_phase" AS ENUM('concept', 'schematic', 'detailed', 'tender', 'construction', 'handover');
  CREATE TYPE "public"."enum_client_files_category" AS ENUM('drawings', 'calculations', 'specifications', 'boq', 'reports', 'minutes', 'other');
  CREATE TYPE "public"."enum_client_files_discipline" AS ENUM('HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES');
  CREATE TYPE "public"."enum_client_files_phase" AS ENUM('concept', 'schematic', 'detailed', 'tender', 'construction', 'handover');
  CREATE TABLE "clients_portal_users" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "clients" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"contact_name" varchar,
  	"contact_phone" varchar,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "client_projects_phases" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"phase" "enum_client_projects_phases_phase" NOT NULL,
  	"status" "enum_client_projects_phases_status" DEFAULT 'pending' NOT NULL,
  	"progress" numeric DEFAULT 0,
  	"start" timestamp(3) with time zone,
  	"end" timestamp(3) with time zone
  );
  
  CREATE TABLE "client_projects_disciplines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"code" "enum_client_projects_disciplines_code" NOT NULL,
  	"progress" numeric DEFAULT 0
  );
  
  CREATE TABLE "client_projects_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "client_projects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"reference" varchar,
  	"client_id" integer NOT NULL,
  	"location" varchar,
  	"status" "enum_client_projects_status" DEFAULT 'active' NOT NULL,
  	"current_phase" "enum_client_projects_current_phase" DEFAULT 'concept' NOT NULL,
  	"manager_name" varchar,
  	"manager_email" varchar,
  	"manager_phone" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "client_files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"project_id" integer NOT NULL,
  	"category" "enum_client_files_category" DEFAULT 'drawings' NOT NULL,
  	"discipline" "enum_client_files_discipline",
  	"phase" "enum_client_files_phase",
  	"revision" varchar,
  	"visible_to_client" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "clients_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "client_projects_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "client_files_id" integer;
  ALTER TABLE "clients_portal_users" ADD CONSTRAINT "clients_portal_users_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "client_projects_phases" ADD CONSTRAINT "client_projects_phases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."client_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "client_projects_disciplines" ADD CONSTRAINT "client_projects_disciplines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."client_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "client_projects_updates" ADD CONSTRAINT "client_projects_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."client_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "client_projects" ADD CONSTRAINT "client_projects_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "client_files" ADD CONSTRAINT "client_files_project_id_client_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."client_projects"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "clients_portal_users_order_idx" ON "clients_portal_users" USING btree ("_order");
  CREATE INDEX "clients_portal_users_parent_id_idx" ON "clients_portal_users" USING btree ("_parent_id");
  CREATE INDEX "clients_updated_at_idx" ON "clients" USING btree ("updated_at");
  CREATE INDEX "clients_created_at_idx" ON "clients" USING btree ("created_at");
  CREATE INDEX "client_projects_phases_order_idx" ON "client_projects_phases" USING btree ("_order");
  CREATE INDEX "client_projects_phases_parent_id_idx" ON "client_projects_phases" USING btree ("_parent_id");
  CREATE INDEX "client_projects_disciplines_order_idx" ON "client_projects_disciplines" USING btree ("_order");
  CREATE INDEX "client_projects_disciplines_parent_id_idx" ON "client_projects_disciplines" USING btree ("_parent_id");
  CREATE INDEX "client_projects_updates_order_idx" ON "client_projects_updates" USING btree ("_order");
  CREATE INDEX "client_projects_updates_parent_id_idx" ON "client_projects_updates" USING btree ("_parent_id");
  CREATE INDEX "client_projects_client_idx" ON "client_projects" USING btree ("client_id");
  CREATE INDEX "client_projects_updated_at_idx" ON "client_projects" USING btree ("updated_at");
  CREATE INDEX "client_projects_created_at_idx" ON "client_projects" USING btree ("created_at");
  CREATE INDEX "client_files_project_idx" ON "client_files" USING btree ("project_id");
  CREATE INDEX "client_files_updated_at_idx" ON "client_files" USING btree ("updated_at");
  CREATE INDEX "client_files_created_at_idx" ON "client_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "client_files_filename_idx" ON "client_files" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_clients_fk" FOREIGN KEY ("clients_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_client_projects_fk" FOREIGN KEY ("client_projects_id") REFERENCES "public"."client_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_client_files_fk" FOREIGN KEY ("client_files_id") REFERENCES "public"."client_files"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_clients_id_idx" ON "payload_locked_documents_rels" USING btree ("clients_id");
  CREATE INDEX "payload_locked_documents_rels_client_projects_id_idx" ON "payload_locked_documents_rels" USING btree ("client_projects_id");
  CREATE INDEX "payload_locked_documents_rels_client_files_id_idx" ON "payload_locked_documents_rels" USING btree ("client_files_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "clients_portal_users" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "clients" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "client_projects_phases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "client_projects_disciplines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "client_projects_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "client_projects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "client_files" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "clients_portal_users" CASCADE;
  DROP TABLE "clients" CASCADE;
  DROP TABLE "client_projects_phases" CASCADE;
  DROP TABLE "client_projects_disciplines" CASCADE;
  DROP TABLE "client_projects_updates" CASCADE;
  DROP TABLE "client_projects" CASCADE;
  DROP TABLE "client_files" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_clients_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_client_projects_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_client_files_fk";
  
  DROP INDEX "payload_locked_documents_rels_clients_id_idx";
  DROP INDEX "payload_locked_documents_rels_client_projects_id_idx";
  DROP INDEX "payload_locked_documents_rels_client_files_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "clients_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "client_projects_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "client_files_id";
  DROP TYPE "public"."enum_client_projects_phases_phase";
  DROP TYPE "public"."enum_client_projects_phases_status";
  DROP TYPE "public"."enum_client_projects_disciplines_code";
  DROP TYPE "public"."enum_client_projects_status";
  DROP TYPE "public"."enum_client_projects_current_phase";
  DROP TYPE "public"."enum_client_files_category";
  DROP TYPE "public"."enum_client_files_discipline";
  DROP TYPE "public"."enum_client_files_phase";`)
}
