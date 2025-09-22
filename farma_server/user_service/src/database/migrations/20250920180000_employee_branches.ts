// 20250920183245186_employee_branches.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("employee_branches", (table) => {
    table
      .uuid("id")
      .primary()
      .defaultTo(knex.raw("gen_random_uuid()"));

    table
      .uuid("employee_id")
      .notNullable()
      .references("id")
      .inTable("employees")
      .onDelete("CASCADE");

    table
      .uuid("branch_id")
      .notNullable()
      .references("id")
      .inTable("branches")
      .onDelete("CASCADE");

    table
      .unique(["employee_id", "branch_id"]);

    table
      .timestamp("created_at")
      .defaultTo(knex.fn.now());

    table
      .timestamp("updated_at")
      .defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("employee_branches");
}
