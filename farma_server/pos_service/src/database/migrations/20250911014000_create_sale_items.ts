// migrations/20250911014000_create_sale_items.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("sale_items", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.uuid("sale_id").notNullable()
      .references("id").inTable("sales").onDelete("CASCADE");

    table.uuid("product_id").notNullable()
      .references("id").inTable("products").onDelete("CASCADE");

    table.integer("quantity").notNullable().defaultTo(1);
    table.decimal("unit_price", 15, 2).notNullable().defaultTo(0); // harga per pcs
    table.decimal("discount", 15, 2).notNullable().defaultTo(0);   // diskon per item
    table.decimal("total_price", 15, 2).notNullable().defaultTo(0); // quantity * unit_price - discount

    table.timestamps(true, true); // created_at & updated_at
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("sale_items");
}
