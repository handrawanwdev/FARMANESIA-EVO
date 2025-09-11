// migrations/20250907010000_create_adjustment.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("adjustment", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.uuid("tenant_id").notNullable();

    table.string("adjustment_number", 50).notNullable().unique(); // nomor adjustment
    table.date("adjustment_date").notNullable().defaultTo(knex.fn.now());

    table.uuid("created_by").notNullable().references("id").inTable("users");
    table.uuid("approved_by").nullable().references("id").inTable("users");

    table.enum("status", ["draft", "approved", "rejected"]).defaultTo("draft");

    table.text("notes");

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
    table.timestamp("approved_at").nullable();

    table.index(["tenant_id"]);
    table.index(["adjustment_number"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("adjustment");
}
