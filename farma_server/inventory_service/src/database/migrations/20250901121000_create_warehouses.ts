// migrations/20250901121000_create_warehouses.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

  await knex.schema.createTable("warehouses", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("warehouse_code", 50).notNullable().unique(); // Kode gudang, misal WH-001
    table.string("warehouse_name", 100).notNullable();          // Nama gudang
    table.uuid("tenant_id").notNullable().references("id").inTable("tenants").onDelete("CASCADE"); // ID tenant
    table.string("address", 255).nullable();                    // Alamat
    table.string("phone", 50).nullable();                       // Telepon
    table.string("email", 100).nullable();                      // Email
    table.integer("capacity").notNullable().defaultTo(0);       // Kapasitas gudang
    table.string("capacity_unit", 20).notNullable().defaultTo('units'); // Satuan kapasitas, misal 'units', 'kg', dll.
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("warehouses");
}
