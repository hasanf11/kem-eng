import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_academy_reels_discipline" AS ENUM('HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES');
  CREATE TYPE "public"."enum_academy_reels_topic" AS ENUM('basics', 'design', 'site', 'codes', 'products', 'maintenance');
  CREATE TYPE "public"."enum_academy_reels_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__academy_reels_v_version_discipline" AS ENUM('HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES');
  CREATE TYPE "public"."enum__academy_reels_v_version_topic" AS ENUM('basics', 'design', 'site', 'codes', 'products', 'maintenance');
  CREATE TYPE "public"."enum__academy_reels_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__academy_reels_v_published_locale" AS ENUM('en', 'ar', 'fr');
  CREATE TABLE "academy_reels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"discipline" "enum_academy_reels_discipline",
  	"topic" "enum_academy_reels_topic",
  	"cover_id" integer,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_academy_reels_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "academy_reels_locales" (
  	"title" varchar,
  	"summary" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_academy_reels_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_url" varchar,
  	"version_discipline" "enum__academy_reels_v_version_discipline",
  	"version_topic" "enum__academy_reels_v_version_topic",
  	"version_cover_id" integer,
  	"version_order" numeric DEFAULT 100,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__academy_reels_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__academy_reels_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_academy_reels_v_locales" (
  	"version_title" varchar,
  	"version_summary" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "academy_reels_id" integer;
  ALTER TABLE "academy_reels" ADD CONSTRAINT "academy_reels_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "academy_reels_locales" ADD CONSTRAINT "academy_reels_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."academy_reels"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_academy_reels_v" ADD CONSTRAINT "_academy_reels_v_parent_id_academy_reels_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."academy_reels"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_academy_reels_v" ADD CONSTRAINT "_academy_reels_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_academy_reels_v_locales" ADD CONSTRAINT "_academy_reels_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_academy_reels_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "academy_reels_cover_idx" ON "academy_reels" USING btree ("cover_id");
  CREATE INDEX "academy_reels_updated_at_idx" ON "academy_reels" USING btree ("updated_at");
  CREATE INDEX "academy_reels_created_at_idx" ON "academy_reels" USING btree ("created_at");
  CREATE INDEX "academy_reels__status_idx" ON "academy_reels" USING btree ("_status");
  CREATE UNIQUE INDEX "academy_reels_locales_locale_parent_id_unique" ON "academy_reels_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "academy_reels_locales_parent_id_idx" ON "academy_reels_locales" USING btree ("_parent_id");
  CREATE INDEX "_academy_reels_v_parent_idx" ON "_academy_reels_v" USING btree ("parent_id");
  CREATE INDEX "_academy_reels_v_version_version_cover_idx" ON "_academy_reels_v" USING btree ("version_cover_id");
  CREATE INDEX "_academy_reels_v_version_version_updated_at_idx" ON "_academy_reels_v" USING btree ("version_updated_at");
  CREATE INDEX "_academy_reels_v_version_version_created_at_idx" ON "_academy_reels_v" USING btree ("version_created_at");
  CREATE INDEX "_academy_reels_v_version_version__status_idx" ON "_academy_reels_v" USING btree ("version__status");
  CREATE INDEX "_academy_reels_v_created_at_idx" ON "_academy_reels_v" USING btree ("created_at");
  CREATE INDEX "_academy_reels_v_updated_at_idx" ON "_academy_reels_v" USING btree ("updated_at");
  CREATE INDEX "_academy_reels_v_snapshot_idx" ON "_academy_reels_v" USING btree ("snapshot");
  CREATE INDEX "_academy_reels_v_published_locale_idx" ON "_academy_reels_v" USING btree ("published_locale");
  CREATE INDEX "_academy_reels_v_latest_idx" ON "_academy_reels_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_academy_reels_v_locales_locale_parent_id_unique" ON "_academy_reels_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_academy_reels_v_locales_parent_id_idx" ON "_academy_reels_v_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_academy_reels_fk" FOREIGN KEY ("academy_reels_id") REFERENCES "public"."academy_reels"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_academy_reels_id_idx" ON "payload_locked_documents_rels" USING btree ("academy_reels_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "academy_reels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "academy_reels_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_academy_reels_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_academy_reels_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "academy_reels" CASCADE;
  DROP TABLE "academy_reels_locales" CASCADE;
  DROP TABLE "_academy_reels_v" CASCADE;
  DROP TABLE "_academy_reels_v_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_academy_reels_fk";
  
  DROP INDEX "payload_locked_documents_rels_academy_reels_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "academy_reels_id";
  DROP TYPE "public"."enum_academy_reels_discipline";
  DROP TYPE "public"."enum_academy_reels_topic";
  DROP TYPE "public"."enum_academy_reels_status";
  DROP TYPE "public"."enum__academy_reels_v_version_discipline";
  DROP TYPE "public"."enum__academy_reels_v_version_topic";
  DROP TYPE "public"."enum__academy_reels_v_version_status";
  DROP TYPE "public"."enum__academy_reels_v_published_locale";`)
}
