import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_requests_type" ADD VALUE 'check-design';
  ALTER TYPE "public"."enum_requests_type" ADD VALUE 'tender';
  ALTER TYPE "public"."enum_requests_type" ADD VALUE 'report';
  ALTER TYPE "public"."enum_requests_type" ADD VALUE 'submittals';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "requests" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE "public"."enum_requests_type";
  CREATE TYPE "public"."enum_requests_type" AS ENUM('contact', 'start-project', 'careers');
  ALTER TABLE "requests" ALTER COLUMN "type" SET DATA TYPE "public"."enum_requests_type" USING "type"::"public"."enum_requests_type";`)
}
