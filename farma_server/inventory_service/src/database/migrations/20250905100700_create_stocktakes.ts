import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("stocktakes");
  if (tableExists) {
    return;
  }
  await knex.schema.createTable("stocktakes", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("tenant_id").notNullable();
    table.uuid("location_id").notNullable();
    table.string("name").notNullable();
    table.string("status").defaultTo("scheduled");
    table.date("scheduled_date");
    table.date("completed_date");
    table.uuid("created_by");
    table.uuid("approved_by");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("stocktakes");
}
