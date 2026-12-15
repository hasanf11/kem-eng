import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "office2_address" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "office2_country" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "office2_phone" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "countries_count" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN "office2_address";
  ALTER TABLE "site_settings" DROP COLUMN "office2_country";
  ALTER TABLE "site_settings" DROP COLUMN "office2_phone";
  ALTER TABLE "site_settings" DROP COLUMN "countries_count";`)
}
