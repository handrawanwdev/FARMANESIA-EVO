// migrations/20250901130000_create_racks.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Pastikan extension uuid tersedia
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

  await knex.schema.createTable("racks", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("rack_code", 50).notNullable();
    table.string("rack_name", 100).notNullable();
    table
      .uuid("warehouse_id")
      .notNullable()
      .references("id")
      .inTable("warehouses")
      .onDelete("CASCADE");
    table.integer("floor_number").notNullable();
    table.integer("capacity").notNullable().defaultTo(0);
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("racks");
}
