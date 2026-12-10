import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('en', 'ar', 'fr');
  CREATE TYPE "public"."enum_requests_type" AS ENUM('contact', 'start-project', 'careers');
  CREATE TYPE "public"."enum_requests_status" AS ENUM('new', 'review', 'quoted', 'progress', 'done', 'closed');
  CREATE TYPE "public"."enum_portfolio_disciplines" AS ENUM('HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES');
  CREATE TYPE "public"."enum_portfolio_case_study" AS ENUM('tower', 'hospital', 'resort');
  CREATE TYPE "public"."enum_portfolio_sector" AS ENUM('residential', 'office', 'hotel', 'hospital', 'retail', 'industrial', 'education', 'mixedUse');
  CREATE TYPE "public"."enum_portfolio_region" AS ENUM('lebanon', 'gulf', 'africa');
  CREATE TYPE "public"."enum_portfolio_stage" AS ENUM('completed', 'construction', 'design');
  CREATE TYPE "public"."enum_portfolio_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__portfolio_v_version_disciplines" AS ENUM('HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES');
  CREATE TYPE "public"."enum__portfolio_v_version_case_study" AS ENUM('tower', 'hospital', 'resort');
  CREATE TYPE "public"."enum__portfolio_v_version_sector" AS ENUM('residential', 'office', 'hotel', 'hospital', 'retail', 'industrial', 'education', 'mixedUse');
  CREATE TYPE "public"."enum__portfolio_v_version_region" AS ENUM('lebanon', 'gulf', 'africa');
  CREATE TYPE "public"."enum__portfolio_v_version_stage" AS ENUM('completed', 'construction', 'design');
  CREATE TYPE "public"."enum__portfolio_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__portfolio_v_published_locale" AS ENUM('en', 'ar', 'fr');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin');
  CREATE TABLE "requests_files" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"path" varchar,
  	"size" numeric
  );
  
  CREATE TABLE "requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" "enum_requests_type" NOT NULL,
  	"status" "enum_requests_status" DEFAULT 'new' NOT NULL,
  	"summary" varchar NOT NULL,
  	"name" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"company" varchar,
  	"message" varchar,
  	"details" jsonb,
  	"locale" varchar,
  	"ip_hash" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "portfolio_disciplines" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_portfolio_disciplines",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "portfolio_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "portfolio_services_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "portfolio_description" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "portfolio_description_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "portfolio_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "portfolio_highlights_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "portfolio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"featured" boolean,
  	"case_study" "enum_portfolio_case_study",
  	"sector" "enum_portfolio_sector",
  	"region" "enum_portfolio_region",
  	"stage" "enum_portfolio_stage" DEFAULT 'completed',
  	"year" numeric,
  	"area_m2" numeric,
  	"floors" numeric,
  	"cover_id" integer,
  	"video_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_portfolio_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "portfolio_locales" (
  	"title" varchar,
  	"country" varchar,
  	"city" varchar,
  	"summary" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "portfolio_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_portfolio_v_version_disciplines" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__portfolio_v_version_disciplines",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_portfolio_v_version_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_portfolio_v_version_services_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_portfolio_v_version_description" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_portfolio_v_version_description_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_portfolio_v_version_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_portfolio_v_version_highlights_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_portfolio_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_featured" boolean,
  	"version_case_study" "enum__portfolio_v_version_case_study",
  	"version_sector" "enum__portfolio_v_version_sector",
  	"version_region" "enum__portfolio_v_version_region",
  	"version_stage" "enum__portfolio_v_version_stage" DEFAULT 'completed',
  	"version_year" numeric,
  	"version_area_m2" numeric,
  	"version_floors" numeric,
  	"version_cover_id" integer,
  	"version_video_url" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__portfolio_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__portfolio_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_portfolio_v_locales" (
  	"version_title" varchar,
  	"version_country" varchar,
  	"version_city" varchar,
  	"version_summary" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_portfolio_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'admin' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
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
  	"focal_y" numeric,
  	"sizes_thumb_url" varchar,
  	"sizes_thumb_width" numeric,
  	"sizes_thumb_height" numeric,
  	"sizes_thumb_mime_type" varchar,
  	"sizes_thumb_filesize" numeric,
  	"sizes_thumb_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"requests_id" integer,
  	"portfolio_id" integer,
  	"users_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "requests_files" ADD CONSTRAINT "requests_files_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_disciplines" ADD CONSTRAINT "portfolio_disciplines_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_services" ADD CONSTRAINT "portfolio_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_services_locales" ADD CONSTRAINT "portfolio_services_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_description" ADD CONSTRAINT "portfolio_description_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_description_locales" ADD CONSTRAINT "portfolio_description_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio_description"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_highlights" ADD CONSTRAINT "portfolio_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_highlights_locales" ADD CONSTRAINT "portfolio_highlights_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio_highlights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio" ADD CONSTRAINT "portfolio_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portfolio_locales" ADD CONSTRAINT "portfolio_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_rels" ADD CONSTRAINT "portfolio_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_rels" ADD CONSTRAINT "portfolio_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_version_disciplines" ADD CONSTRAINT "_portfolio_v_version_disciplines_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_portfolio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_version_services" ADD CONSTRAINT "_portfolio_v_version_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_version_services_locales" ADD CONSTRAINT "_portfolio_v_version_services_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_v_version_services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_version_description" ADD CONSTRAINT "_portfolio_v_version_description_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_version_description_locales" ADD CONSTRAINT "_portfolio_v_version_description_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_v_version_description"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_version_highlights" ADD CONSTRAINT "_portfolio_v_version_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_version_highlights_locales" ADD CONSTRAINT "_portfolio_v_version_highlights_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_v_version_highlights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v" ADD CONSTRAINT "_portfolio_v_parent_id_portfolio_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portfolio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_v" ADD CONSTRAINT "_portfolio_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_v_locales" ADD CONSTRAINT "_portfolio_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_rels" ADD CONSTRAINT "_portfolio_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_portfolio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_v_rels" ADD CONSTRAINT "_portfolio_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_requests_fk" FOREIGN KEY ("requests_id") REFERENCES "public"."requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_portfolio_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "requests_files_order_idx" ON "requests_files" USING btree ("_order");
  CREATE INDEX "requests_files_parent_id_idx" ON "requests_files" USING btree ("_parent_id");
  CREATE INDEX "requests_updated_at_idx" ON "requests" USING btree ("updated_at");
  CREATE INDEX "requests_created_at_idx" ON "requests" USING btree ("created_at");
  CREATE INDEX "portfolio_disciplines_order_idx" ON "portfolio_disciplines" USING btree ("order");
  CREATE INDEX "portfolio_disciplines_parent_idx" ON "portfolio_disciplines" USING btree ("parent_id");
  CREATE INDEX "portfolio_services_order_idx" ON "portfolio_services" USING btree ("_order");
  CREATE INDEX "portfolio_services_parent_id_idx" ON "portfolio_services" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "portfolio_services_locales_locale_parent_id_unique" ON "portfolio_services_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "portfolio_services_locales_parent_id_idx" ON "portfolio_services_locales" USING btree ("_parent_id");
  CREATE INDEX "portfolio_description_order_idx" ON "portfolio_description" USING btree ("_order");
  CREATE INDEX "portfolio_description_parent_id_idx" ON "portfolio_description" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "portfolio_description_locales_locale_parent_id_unique" ON "portfolio_description_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "portfolio_description_locales_parent_id_idx" ON "portfolio_description_locales" USING btree ("_parent_id");
  CREATE INDEX "portfolio_highlights_order_idx" ON "portfolio_highlights" USING btree ("_order");
  CREATE INDEX "portfolio_highlights_parent_id_idx" ON "portfolio_highlights" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "portfolio_highlights_locales_locale_parent_id_unique" ON "portfolio_highlights_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "portfolio_highlights_locales_parent_id_idx" ON "portfolio_highlights_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "portfolio_slug_idx" ON "portfolio" USING btree ("slug");
  CREATE INDEX "portfolio_cover_idx" ON "portfolio" USING btree ("cover_id");
  CREATE INDEX "portfolio_updated_at_idx" ON "portfolio" USING btree ("updated_at");
  CREATE INDEX "portfolio_created_at_idx" ON "portfolio" USING btree ("created_at");
  CREATE INDEX "portfolio__status_idx" ON "portfolio" USING btree ("_status");
  CREATE UNIQUE INDEX "portfolio_locales_locale_parent_id_unique" ON "portfolio_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "portfolio_locales_parent_id_idx" ON "portfolio_locales" USING btree ("_parent_id");
  CREATE INDEX "portfolio_rels_order_idx" ON "portfolio_rels" USING btree ("order");
  CREATE INDEX "portfolio_rels_parent_idx" ON "portfolio_rels" USING btree ("parent_id");
  CREATE INDEX "portfolio_rels_path_idx" ON "portfolio_rels" USING btree ("path");
  CREATE INDEX "portfolio_rels_media_id_idx" ON "portfolio_rels" USING btree ("media_id");
  CREATE INDEX "_portfolio_v_version_disciplines_order_idx" ON "_portfolio_v_version_disciplines" USING btree ("order");
  CREATE INDEX "_portfolio_v_version_disciplines_parent_idx" ON "_portfolio_v_version_disciplines" USING btree ("parent_id");
  CREATE INDEX "_portfolio_v_version_services_order_idx" ON "_portfolio_v_version_services" USING btree ("_order");
  CREATE INDEX "_portfolio_v_version_services_parent_id_idx" ON "_portfolio_v_version_services" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_portfolio_v_version_services_locales_locale_parent_id_uniqu" ON "_portfolio_v_version_services_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_portfolio_v_version_services_locales_parent_id_idx" ON "_portfolio_v_version_services_locales" USING btree ("_parent_id");
  CREATE INDEX "_portfolio_v_version_description_order_idx" ON "_portfolio_v_version_description" USING btree ("_order");
  CREATE INDEX "_portfolio_v_version_description_parent_id_idx" ON "_portfolio_v_version_description" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_portfolio_v_version_description_locales_locale_parent_id_un" ON "_portfolio_v_version_description_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_portfolio_v_version_description_locales_parent_id_idx" ON "_portfolio_v_version_description_locales" USING btree ("_parent_id");
  CREATE INDEX "_portfolio_v_version_highlights_order_idx" ON "_portfolio_v_version_highlights" USING btree ("_order");
  CREATE INDEX "_portfolio_v_version_highlights_parent_id_idx" ON "_portfolio_v_version_highlights" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_portfolio_v_version_highlights_locales_locale_parent_id_uni" ON "_portfolio_v_version_highlights_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_portfolio_v_version_highlights_locales_parent_id_idx" ON "_portfolio_v_version_highlights_locales" USING btree ("_parent_id");
  CREATE INDEX "_portfolio_v_parent_idx" ON "_portfolio_v" USING btree ("parent_id");
  CREATE INDEX "_portfolio_v_version_version_slug_idx" ON "_portfolio_v" USING btree ("version_slug");
  CREATE INDEX "_portfolio_v_version_version_cover_idx" ON "_portfolio_v" USING btree ("version_cover_id");
  CREATE INDEX "_portfolio_v_version_version_updated_at_idx" ON "_portfolio_v" USING btree ("version_updated_at");
  CREATE INDEX "_portfolio_v_version_version_created_at_idx" ON "_portfolio_v" USING btree ("version_created_at");
  CREATE INDEX "_portfolio_v_version_version__status_idx" ON "_portfolio_v" USING btree ("version__status");
  CREATE INDEX "_portfolio_v_created_at_idx" ON "_portfolio_v" USING btree ("created_at");
  CREATE INDEX "_portfolio_v_updated_at_idx" ON "_portfolio_v" USING btree ("updated_at");
  CREATE INDEX "_portfolio_v_snapshot_idx" ON "_portfolio_v" USING btree ("snapshot");
  CREATE INDEX "_portfolio_v_published_locale_idx" ON "_portfolio_v" USING btree ("published_locale");
  CREATE INDEX "_portfolio_v_latest_idx" ON "_portfolio_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_portfolio_v_locales_locale_parent_id_unique" ON "_portfolio_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_portfolio_v_locales_parent_id_idx" ON "_portfolio_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_portfolio_v_rels_order_idx" ON "_portfolio_v_rels" USING btree ("order");
  CREATE INDEX "_portfolio_v_rels_parent_idx" ON "_portfolio_v_rels" USING btree ("parent_id");
  CREATE INDEX "_portfolio_v_rels_path_idx" ON "_portfolio_v_rels" USING btree ("path");
  CREATE INDEX "_portfolio_v_rels_media_id_idx" ON "_portfolio_v_rels" USING btree ("media_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumb_sizes_thumb_filename_idx" ON "media" USING btree ("sizes_thumb_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("requests_id");
  CREATE INDEX "payload_locked_documents_rels_portfolio_id_idx" ON "payload_locked_documents_rels" USING btree ("portfolio_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "requests_files" CASCADE;
  DROP TABLE "requests" CASCADE;
  DROP TABLE "portfolio_disciplines" CASCADE;
  DROP TABLE "portfolio_services" CASCADE;
  DROP TABLE "portfolio_services_locales" CASCADE;
  DROP TABLE "portfolio_description" CASCADE;
  DROP TABLE "portfolio_description_locales" CASCADE;
  DROP TABLE "portfolio_highlights" CASCADE;
  DROP TABLE "portfolio_highlights_locales" CASCADE;
  DROP TABLE "portfolio" CASCADE;
  DROP TABLE "portfolio_locales" CASCADE;
  DROP TABLE "portfolio_rels" CASCADE;
  DROP TABLE "_portfolio_v_version_disciplines" CASCADE;
  DROP TABLE "_portfolio_v_version_services" CASCADE;
  DROP TABLE "_portfolio_v_version_services_locales" CASCADE;
  DROP TABLE "_portfolio_v_version_description" CASCADE;
  DROP TABLE "_portfolio_v_version_description_locales" CASCADE;
  DROP TABLE "_portfolio_v_version_highlights" CASCADE;
  DROP TABLE "_portfolio_v_version_highlights_locales" CASCADE;
  DROP TABLE "_portfolio_v" CASCADE;
  DROP TABLE "_portfolio_v_locales" CASCADE;
  DROP TABLE "_portfolio_v_rels" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_requests_type";
  DROP TYPE "public"."enum_requests_status";
  DROP TYPE "public"."enum_portfolio_disciplines";
  DROP TYPE "public"."enum_portfolio_case_study";
  DROP TYPE "public"."enum_portfolio_sector";
  DROP TYPE "public"."enum_portfolio_region";
  DROP TYPE "public"."enum_portfolio_stage";
  DROP TYPE "public"."enum_portfolio_status";
  DROP TYPE "public"."enum__portfolio_v_version_disciplines";
  DROP TYPE "public"."enum__portfolio_v_version_case_study";
  DROP TYPE "public"."enum__portfolio_v_version_sector";
  DROP TYPE "public"."enum__portfolio_v_version_region";
  DROP TYPE "public"."enum__portfolio_v_version_stage";
  DROP TYPE "public"."enum__portfolio_v_version_status";
  DROP TYPE "public"."enum__portfolio_v_published_locale";
  DROP TYPE "public"."enum_users_role";`)
}
