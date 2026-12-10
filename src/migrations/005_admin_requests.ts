import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "requests" ADD COLUMN "assigned_to_id" integer;
  ALTER TABLE "requests" ADD COLUMN "client_id" integer;
  ALTER TABLE "requests" ADD CONSTRAINT "requests_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "requests" ADD CONSTRAINT "requests_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "requests_assigned_to_idx" ON "requests" USING btree ("assigned_to_id");
  CREATE INDEX "requests_client_idx" ON "requests" USING btree ("client_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "requests" DROP CONSTRAINT "requests_assigned_to_id_users_id_fk";
  
  ALTER TABLE "requests" DROP CONSTRAINT "requests_client_id_clients_id_fk";
  
  DROP INDEX "requests_assigned_to_idx";
  DROP INDEX "requests_client_idx";
  ALTER TABLE "requests" DROP COLUMN "assigned_to_id";
  ALTER TABLE "requests" DROP COLUMN "client_id";`)
}
