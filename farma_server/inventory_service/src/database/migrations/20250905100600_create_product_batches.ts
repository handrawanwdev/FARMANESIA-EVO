import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("product_batches");
  if (tableExists) {
    return;
  }
  await knex.schema.createTable("product_batches", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("tenant_id").notNullable();
    table.uuid("product_id").notNullable();
    table.string("batch_number").notNullable();
    table.date("expiry_date");
    table.integer("quantity").defaultTo(0);
    table.decimal("cost_price", 15, 2).defaultTo(0);
    table.uuid("supplier_id");
    table.date("received_date");
    table.string("status").defaultTo("active");
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("product_batches");
}
