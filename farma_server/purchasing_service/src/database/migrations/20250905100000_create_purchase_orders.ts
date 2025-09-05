// migrations/20250906120000_create_purchase_orders.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Pastikan extension untuk UUID tersedia
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

  // Tabel purchase_orders
  await knex.schema.createTable("purchase_orders", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("tenant_id").notNullable().references("id").inTable("tenants").onDelete("CASCADE");
    table.string("order_number").notNullable().unique();
    table.uuid("supplier_id").notNullable().references("id").inTable("suppliers").onDelete("SET NULL");
    table.date("order_date").notNullable();
    table.date("expected_delivery_date").nullable();
    table.string("status").notNullable().defaultTo("draft"); // draft / submitted / received / cancelled
    table.timestamps(true, true); // created_at & updated_at
  });

  // Tabel purchase_order_items
  await knex.schema.createTable("purchase_order_items", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("purchase_order_id").notNullable().references("id").inTable("purchase_orders").onDelete("CASCADE");
    table.uuid("product_id").notNullable().references("id").inTable("products").onDelete("SET NULL");
    table.integer("quantity").notNullable();
    table.decimal("unit_price", 15, 2).notNullable();
    table.decimal("total_price", 15, 2).notNullable();
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("purchase_order_items");
  await knex.schema.dropTableIfExists("purchase_orders");
}
