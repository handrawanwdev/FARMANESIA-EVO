// migrations/20250906120000_create_purchase_orders.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Pastikan extension untuk UUID tersedia
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

  // Tabel purchase_orders
  const purchaseOrdersExist = await knex.schema.hasTable("purchase_orders");
  if (purchaseOrdersExist) {
    return;
  }
  await knex.schema.createTable("purchase_orders", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("tenant_id")
      .notNullable()
      .references("id")
      .inTable("tenants")
      .onDelete("CASCADE");
    table
      .uuid("supplier_id")
      .notNullable()
      .references("id")
      .inTable("suppliers")
      .onDelete("CASCADE");

    table.string("order_number").notNullable().unique();
    table.date("order_date").notNullable();
    table.date("expected_date");
    table.string("invoice_number");
    table.text("notes");

    table
      .enum("status", [
        "pending",
        "approved",
        "shipped",
        "partial",
        "completed",
        "returned",
      ])
      .defaultTo("pending");

    table
      .enum("payment_status", ["unpaid", "partial", "paid"])
      .defaultTo("unpaid");
    table.enum("return_status", ["none", "partial", "full"]).defaultTo("none");

    table.uuid("created_by").references("id").inTable("users");
    table.uuid("approved_by").references("id").inTable("users");
    table.date("approval_date");
    table.text("approval_notes");

    table.timestamps(true, true);
  });

  // Tabel purchase_order_items
  const purchaseOrderItemsExist = await knex.schema.hasTable("purchase_order_items");
  if (purchaseOrderItemsExist) {
    return;
  }
  await knex.schema.createTable("purchase_order_items", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("purchase_order_id")
      .notNullable()
      .references("id")
      .inTable("purchase_orders")
      .onDelete("CASCADE");
    table
      .uuid("product_id")
      .notNullable()
      .references("id")
      .inTable("products")
      .onDelete("SET NULL");
    table.string("batch_number", 255).nullable();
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
