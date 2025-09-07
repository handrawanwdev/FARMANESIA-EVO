// migrations/20250907001000_create_product_stocks.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("product_stocks", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.uuid("tenant_id").notNullable(); // multi-tenant
    table.uuid("product_id").notNullable()
         .references("id").inTable("products").onDelete("CASCADE");
    table.uuid("racks_id").nullable()
         .references("id").inTable("racks").onDelete("SET NULL");

    table.integer("quantity").notNullable().defaultTo(0); // stok tersedia
    table.integer("reserved_stock").notNullable().defaultTo(0); // stok yang sudah di-reserve (misal untuk order)
    table.integer("available_stock").notNullable().defaultTo(0); // stok yang bisa digunakan / dijual
    table.integer("total_stock").notNullable().defaultTo(0); // total stok (quantity + reserved_stock)

    table.timestamp("last_updated").defaultTo(knex.fn.now());

    table.primary(["tenant_id", "product_id"]); // primary key komposit
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("product_stocks");
}
