// migrations/20250924000003_create_promotion_buy_x_get_y_products.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Tabel relasi promo ke produk
  await knex.schema.createTable("promotion_buy_x_get_y_products", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("promotion_buy_x_get_y_id")
      .notNullable()
      .references("id")
      .inTable("promotion_buy_x_get_y")
      .onDelete("CASCADE");
    table
      .uuid("product_id")
      .notNullable()
      .references("id")
      .inTable("products")
      .onDelete("CASCADE");
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("promotion_buy_x_get_y_products");
}
