// 20250905130300_create_stock_levels.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("stock_levels");
  if (tableExists) {
    return;
  }
  await knex.schema.createTable("stock_levels", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("tenant_id").notNullable();
    table.uuid("product_id").notNullable();
    table.uuid("location_id").notNullable();
    table.integer("current_stock").defaultTo(0); // Jumlah stok real
    table.integer("reserved_stock").defaultTo(0); // Stok reserved
    table.integer("available_stock").defaultTo(0); // current - reserved
    table.decimal("avg_cost", 15, 2).defaultTo(0); // Harga rata-rata
    table.timestamp("last_updated").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("stock_levels");
}
