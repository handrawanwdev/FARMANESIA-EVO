// migrations/20250907011000_create_stock_adjustments.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("stock_adjustments", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.uuid("tenant_id").notNullable();

    table.uuid("stocktake_id").notNullable()
      .references("id")
      .inTable("stocktakes")
      .onDelete("CASCADE");

    table.uuid("product_id").notNullable()
      .references("id")
      .inTable("products")
      .onDelete("CASCADE");

    table.string("batch_number").notNullable();

    table.integer("system_quantity").notNullable();   // jumlah di sistem
    table.integer("counted_quantity").notNullable();  // hasil opname
    table.integer("adjustment_quantity").notNullable(); // counted - system

    table.enum("adjustment_type", ["increase", "decrease"]).notNullable();

    table.text("reason"); // opsional: catatan kenapa ada selisih (hilang, expired, rusak, dll)

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.unique(["tenant_id", "stocktake_id", "product_id", "batch_number"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("stock_adjustments");
}
