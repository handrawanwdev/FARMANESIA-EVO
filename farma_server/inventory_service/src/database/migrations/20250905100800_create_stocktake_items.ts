import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("stocktake_items");
  if (tableExists) {
    return;
  }

  await knex.schema.createTable("stocktake_items", (table) => {
    table
      .uuid("id")
      .primary()
      .defaultTo(knex.raw("gen_random_uuid()"));

    table
      .uuid("stocktake_id")
      .notNullable()
      .references("id")
      .inTable("stocktakes")
      .onDelete("CASCADE");

    table
      .uuid("product_id")
      .notNullable()
      .references("id")
      .inTable("products")
      .onDelete("CASCADE");

    table.integer("system_stock").defaultTo(0); // Stok di sistem
    table.integer("counted_stock").defaultTo(0); // Stok fisik
    table.integer("variance").defaultTo(0); // Selisih
    table.decimal("unit_cost", 15, 2).defaultTo(0);
    table.decimal("variance_value", 15, 2).defaultTo(0);

    table.string("batch_number");
    table.date("expiry_date");
    table.text("notes");

    table.uuid("counted_by");
    table.timestamp("counted_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("stocktake_items");
}
