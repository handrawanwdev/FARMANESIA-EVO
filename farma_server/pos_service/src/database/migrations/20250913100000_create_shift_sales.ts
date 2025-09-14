// migrations/20250913100000_create_shift_sales.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("shift_sales", (table) => {
    table
      .uuid("id")
      .primary()
      .defaultTo(knex.raw("gen_random_uuid()")); // id unik

    table
      .uuid("shift_id")
      .notNullable()
      .references("id")
      .inTable("shifts")
      .onDelete("CASCADE");

    table
      .uuid("sale_id")
      .notNullable()
      .references("id")
      .inTable("sales")
      .onDelete("CASCADE");

    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("shift_sales");
}
