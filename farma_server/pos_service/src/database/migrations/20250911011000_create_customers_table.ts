// migrations/20250911_create_customers_table.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Pastikan extension uuid tersedia (Postgres)
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

  await knex.schema.createTable("customers", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.string("full_name", 255).notNullable(); // Nama Lengkap
    table.string("phone", 50).nullable();        // No. Telepon
    table.string("email", 255).notNullable().unique(); // Email (unique)
    table.text("address").nullable();            // Alamat

    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("customers");
}