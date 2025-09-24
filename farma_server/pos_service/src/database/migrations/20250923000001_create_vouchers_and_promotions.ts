// migrations/20250923_create_vouchers_and_promotions.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // =======================
  // Table: vouchers
  // =======================
  await knex.schema.createTable("vouchers", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("code").notNullable().unique();
    table.string("category");
    table.enu("discount_type", ["percentage", "nominal"]).notNullable();
    table.decimal("discount_value", 15, 2).defaultTo(0);
    table.decimal("min_purchase", 15, 2).defaultTo(0);
    table.decimal("max_discount", 15, 2).defaultTo(0);
    table.uuid('tenant_id').notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.date("valid_until").notNullable();
    table.timestamps(true, true);
  });

  // =======================
  // Table: promotions
  // =======================
  await knex.schema.createTable("promotions", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name").notNullable();
    table.text("description");
    table
      .enu("discount_type", ["percentage", "nominal", "buy_x_get_y", "bundle"])
      .notNullable();
    table.decimal("discount_value", 15, 2).defaultTo(0);
    table.decimal("min_purchase", 15, 2).defaultTo(0);
    table.decimal("max_discount", 15, 2).defaultTo(0);
    table.uuid('tenant_id').notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.date("start_date").notNullable();
    table.date("end_date").notNullable();
    table.enu("status", ["active", "inactive"]).defaultTo("active");
    table.timestamps(true, true);
  });

  // =======================
  // Table: promotion_buy_x_get_y
  // =======================
  await knex.schema.createTable("promotion_buy_x_get_y", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("promotion_id")
      .notNullable()
      .references("id")
      .inTable("promotions")
      .onDelete("CASCADE");
    table.integer("buy_quantity").notNullable().defaultTo(0);
    table.integer("free_quantity").notNullable().defaultTo(0);
    table.timestamps(true, true);
  });

  // =======================
  // Table: promotion_bundle_products
  // =======================
  await knex.schema.createTable("promotion_bundle_products", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("promotion_id")
      .notNullable()
      .references("id")
      .inTable("promotions")
      .onDelete("CASCADE");
    table.uuid("product_id").notNullable(); // asumsikan product ada di table products
    table.integer("min_quantity").defaultTo(1);
    table.integer("max_quantity").defaultTo(999);
    table.enu("bundle_discount_type", ["percentage", "nominal"]).defaultTo(
      "percentage"
    );
    table.decimal("bundle_discount_value", 15, 2).defaultTo(0);
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("promotion_bundle_products");
  await knex.schema.dropTableIfExists("promotion_buy_x_get_y");
  await knex.schema.dropTableIfExists("promotions");
  await knex.schema.dropTableIfExists("vouchers");
}
