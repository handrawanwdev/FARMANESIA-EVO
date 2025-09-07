import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasTable("product_categories");
  if (!exists) {
    await knex.schema.createTable("product_categories", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.string("name", 255).notNullable();
      table.string("code", 50).unique();
      table.uuid("tenant_id").notNullable()
        .references("id").inTable("tenants").onDelete("CASCADE");
      table.string("color", 50).nullable();
      table.text("description").nullable();
      table.boolean("is_active").defaultTo(true);
      table.timestamp("created_at").defaultTo(knex.fn.now());
      table.timestamp("updated_at").defaultTo(knex.fn.now());
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("product_categories");
}
