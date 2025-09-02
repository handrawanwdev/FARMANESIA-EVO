// migrations/20250902120000_create_m_user_roles.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("m_user_roles", (table) => {
    table.increments("id").primary();
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("m_users")
      .onDelete("CASCADE");
    table
      .integer("role_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("m_roles")
      .onDelete("CASCADE");

    table.unique(["user_id", "role_id"]); // biar gak dobel assign role yg sama
    table.timestamps(true, true); // created_at, updated_at
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("m_user_roles");
}
