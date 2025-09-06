import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasTable("manufacturers");
  if (!exists) {
    await knex.schema.createTable("manufacturers", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.text("name").notNullable();
      table.string("code", 50).unique();
      table.uuid("tenant_id").notNullable()
        .references("id").inTable("tenants").onDelete("CASCADE");

      table.timestamp("created_at").defaultTo(knex.fn.now());
      table.timestamp("updated_at").defaultTo(knex.fn.now());
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("manufacturers");
}
