import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;
  ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
  DROP TYPE "public"."enum_users_role";
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'manager', 'engineer', 'editor');
  ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."enum_users_role" USING "role"::"public"."enum_users_role";
  CREATE TABLE "site_settings_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"contact_person" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"whatsapp" varchar,
  	"address_line" varchar,
  	"country" varchar,
  	"map_query" varchar,
  	"instagram" varchar,
  	"linkedin" varchar,
  	"years_experience" numeric,
  	"projects_count" numeric,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "calculator_rates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"confirmed" boolean DEFAULT false,
  	"currency" varchar DEFAULT 'USD' NOT NULL,
  	"types_residential_low" numeric DEFAULT 95 NOT NULL,
  	"types_residential_high" numeric DEFAULT 150 NOT NULL,
  	"types_residential_hv" numeric DEFAULT 30 NOT NULL,
  	"types_residential_pl" numeric DEFAULT 22 NOT NULL,
  	"types_residential_ff" numeric DEFAULT 8 NOT NULL,
  	"types_residential_el" numeric DEFAULT 27 NOT NULL,
  	"types_residential_lc" numeric DEFAULT 8 NOT NULL,
  	"types_residential_bm" numeric DEFAULT 2 NOT NULL,
  	"types_residential_sp" numeric DEFAULT 3 NOT NULL,
  	"types_office_low" numeric DEFAULT 140 NOT NULL,
  	"types_office_high" numeric DEFAULT 210 NOT NULL,
  	"types_office_hv" numeric DEFAULT 36 NOT NULL,
  	"types_office_pl" numeric DEFAULT 10 NOT NULL,
  	"types_office_ff" numeric DEFAULT 9 NOT NULL,
  	"types_office_el" numeric DEFAULT 26 NOT NULL,
  	"types_office_lc" numeric DEFAULT 11 NOT NULL,
  	"types_office_bm" numeric DEFAULT 5 NOT NULL,
  	"types_office_sp" numeric DEFAULT 3 NOT NULL,
  	"types_hotel_low" numeric DEFAULT 210 NOT NULL,
  	"types_hotel_high" numeric DEFAULT 320 NOT NULL,
  	"types_hotel_hv" numeric DEFAULT 33 NOT NULL,
  	"types_hotel_pl" numeric DEFAULT 17 NOT NULL,
  	"types_hotel_ff" numeric DEFAULT 8 NOT NULL,
  	"types_hotel_el" numeric DEFAULT 24 NOT NULL,
  	"types_hotel_lc" numeric DEFAULT 10 NOT NULL,
  	"types_hotel_bm" numeric DEFAULT 4 NOT NULL,
  	"types_hotel_sp" numeric DEFAULT 4 NOT NULL,
  	"types_hospital_low" numeric DEFAULT 290 NOT NULL,
  	"types_hospital_high" numeric DEFAULT 450 NOT NULL,
  	"types_hospital_hv" numeric DEFAULT 34 NOT NULL,
  	"types_hospital_pl" numeric DEFAULT 13 NOT NULL,
  	"types_hospital_ff" numeric DEFAULT 7 NOT NULL,
  	"types_hospital_el" numeric DEFAULT 24 NOT NULL,
  	"types_hospital_lc" numeric DEFAULT 10 NOT NULL,
  	"types_hospital_bm" numeric DEFAULT 4 NOT NULL,
  	"types_hospital_sp" numeric DEFAULT 8 NOT NULL,
  	"types_retail_low" numeric DEFAULT 150 NOT NULL,
  	"types_retail_high" numeric DEFAULT 230 NOT NULL,
  	"types_retail_hv" numeric DEFAULT 37 NOT NULL,
  	"types_retail_pl" numeric DEFAULT 9 NOT NULL,
  	"types_retail_ff" numeric DEFAULT 11 NOT NULL,
  	"types_retail_el" numeric DEFAULT 26 NOT NULL,
  	"types_retail_lc" numeric DEFAULT 10 NOT NULL,
  	"types_retail_bm" numeric DEFAULT 4 NOT NULL,
  	"types_retail_sp" numeric DEFAULT 3 NOT NULL,
  	"types_industrial_low" numeric DEFAULT 70 NOT NULL,
  	"types_industrial_high" numeric DEFAULT 120 NOT NULL,
  	"types_industrial_hv" numeric DEFAULT 28 NOT NULL,
  	"types_industrial_pl" numeric DEFAULT 12 NOT NULL,
  	"types_industrial_ff" numeric DEFAULT 16 NOT NULL,
  	"types_industrial_el" numeric DEFAULT 32 NOT NULL,
  	"types_industrial_lc" numeric DEFAULT 7 NOT NULL,
  	"types_industrial_bm" numeric DEFAULT 3 NOT NULL,
  	"types_industrial_sp" numeric DEFAULT 2 NOT NULL,
  	"types_education_low" numeric DEFAULT 130 NOT NULL,
  	"types_education_high" numeric DEFAULT 190 NOT NULL,
  	"types_education_hv" numeric DEFAULT 33 NOT NULL,
  	"types_education_pl" numeric DEFAULT 14 NOT NULL,
  	"types_education_ff" numeric DEFAULT 9 NOT NULL,
  	"types_education_el" numeric DEFAULT 27 NOT NULL,
  	"types_education_lc" numeric DEFAULT 11 NOT NULL,
  	"types_education_bm" numeric DEFAULT 4 NOT NULL,
  	"types_education_sp" numeric DEFAULT 2 NOT NULL,
  	"types_mixed_use_low" numeric DEFAULT 160 NOT NULL,
  	"types_mixed_use_high" numeric DEFAULT 240 NOT NULL,
  	"types_mixed_use_hv" numeric DEFAULT 34 NOT NULL,
  	"types_mixed_use_pl" numeric DEFAULT 15 NOT NULL,
  	"types_mixed_use_ff" numeric DEFAULT 9 NOT NULL,
  	"types_mixed_use_el" numeric DEFAULT 25 NOT NULL,
  	"types_mixed_use_lc" numeric DEFAULT 10 NOT NULL,
  	"types_mixed_use_bm" numeric DEFAULT 4 NOT NULL,
  	"types_mixed_use_sp" numeric DEFAULT 3 NOT NULL,
  	"location_lebanon" numeric DEFAULT 1 NOT NULL,
  	"location_gulf" numeric DEFAULT 1.28 NOT NULL,
  	"location_africa" numeric DEFAULT 1.18 NOT NULL,
  	"spec_standard" numeric DEFAULT 1 NOT NULL,
  	"spec_premium" numeric DEFAULT 1.2 NOT NULL,
  	"spec_luxury" numeric DEFAULT 1.45 NOT NULL,
  	"fee_low" numeric DEFAULT 4 NOT NULL,
  	"fee_high" numeric DEFAULT 6 NOT NULL,
  	"scope_concept" numeric DEFAULT 0.3 NOT NULL,
  	"scope_full" numeric DEFAULT 1 NOT NULL,
  	"scope_full_bim" numeric DEFAULT 1.3 NOT NULL,
  	"scope_full_supervision" numeric DEFAULT 1.55 NOT NULL,
  	"minimum_fee" numeric DEFAULT 3000 NOT NULL,
  	"minimum_fee_per_m2" numeric DEFAULT 1.5 NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'engineer'::"public"."enum_users_role";
  ALTER TABLE "site_settings_partners" ADD CONSTRAINT "site_settings_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_partners_order_idx" ON "site_settings_partners" USING btree ("_order");
  CREATE INDEX "site_settings_partners_parent_id_idx" ON "site_settings_partners" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculator_rates" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_settings_partners" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "calculator_rates" CASCADE;
  ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'admin'::text;
  UPDATE "users" SET "role" = 'admin';
  DROP TYPE "public"."enum_users_role";
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin');
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'admin'::"public"."enum_users_role";
  ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."enum_users_role" USING "role"::"public"."enum_users_role";`)
}
