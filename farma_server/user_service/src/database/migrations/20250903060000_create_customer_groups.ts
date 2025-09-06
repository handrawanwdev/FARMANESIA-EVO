// 20250903060000_create_customer_groups.ts

import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("customer_groups");
  if (tableExists) {
    return;
  }
  return knex.schema.createTable("customer_groups", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name", 100).notNullable().unique(); // Reguler, Member, Grosir, Reseller, VIP
    table.string("description", 255).nullable();

    // timestamps
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("customer_groups");
}
