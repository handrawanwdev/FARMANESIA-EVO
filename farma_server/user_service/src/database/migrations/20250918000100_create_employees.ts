// migrations/20250918000100_create_employees.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("employees", (table) => {
    table
      .uuid("id")
      .defaultTo(knex.raw("gen_random_uuid()"))
      .primary();

    table.string("full_name", 150).notNullable();
    table.string("role", 100).notNullable();
    table.string("placement", 150);
    table.boolean("is_multi_branch").defaultTo(false);

    table.string("email", 150).notNullable().unique();
    table.string("phone_number", 20);

    table.string("username", 100).notNullable().unique();
    table.text("password_hash").notNullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("employees");
}
