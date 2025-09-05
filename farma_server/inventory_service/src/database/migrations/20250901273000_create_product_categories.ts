import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasTable("product_categories");
  if (!exists) {
    return knex.schema.createTable("product_categories", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.uuid("tenant_id").notNullable().references("id").inTable("tenants").onDelete("CASCADE");
      table.string("name", 255).notNullable();
      table.string("description", 500);
      table.text("color");
      table.uuid("parent_id").references("id").inTable("product_categories").onDelete("SET NULL");
      table.boolean("is_active").defaultTo(true);
      table.timestamp("created_at", { useTz: true }).defaultTo(knex.fn.now());
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("product_categories");
}
