import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("stock_movements");
  if (tableExists) {
    return;
  }
  await knex.schema.createTable("stock_movements", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("tenant_id").notNullable();
    table.uuid("product_id").notNullable();
    table.uuid("location_id").notNullable();
    table.string("movement_type").notNullable(); // IN, OUT, TRANSFER, ADJUSTMENT
    table.integer("quantity").notNullable();
    table.decimal("unit_cost", 15, 2).defaultTo(0);
    table.string("reference_type"); // PO, SO, Stocktake
    table.string("reference_id");
    table.string("batch_number");
    table.date("expiry_date");
    table.text("notes");
    table.uuid("created_by");
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("stock_movements");
}
