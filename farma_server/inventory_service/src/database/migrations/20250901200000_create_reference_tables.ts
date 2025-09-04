// migrations/20250901200000_create_reference_tables.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

  // Tabel Tenants
  await knex.schema.createTableIfNotExists("tenants", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.text("name").notNullable();
    table.string("code", 50).unique();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  // Tabel Kategori Produk
  await knex.schema.createTableIfNotExists("product_categories", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name", 255).notNullable();
    table.string("code", 50).unique();
    table.uuid("tenant_id").notNullable();
    table.foreign("tenant_id").references("id").inTable("tenants").onDelete("CASCADE");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  // Tabel Manufacturers / Pabrikan
  await knex.schema.createTableIfNotExists("manufacturers", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.text("name").notNullable();
    table.string("code", 50).unique();
    table.uuid("tenant_id").notNullable();
    table.foreign("tenant_id").references("id").inTable("tenants").onDelete("CASCADE");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("manufacturers");
  await knex.schema.dropTableIfExists("product_categories");
  await knex.schema.dropTableIfExists("tenants");
}
