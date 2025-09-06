// migrations/20250902120000_create_user_roles.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("user_roles", (table) => {
    table
      .uuid("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table
      .uuid("role_id")
      .references("id")
      .inTable("roles")
      .onDelete("CASCADE");

    table.unique(["user_id", "role_id"]); // biar gak dobel assign role yg sama
    table.timestamps(true, true); // created_at, updated_at
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("user_roles");
}
