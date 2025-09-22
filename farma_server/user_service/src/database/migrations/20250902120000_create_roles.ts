import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("roles", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name").notNullable().unique();
    table.string("description");
    table.timestamps(true, true);
  });

  await knex.schema.createTable("permissions", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name").notNullable();
    table.string("key").nullable();
    table.string("description");
    table.string("group").defaultTo("General");
    table.timestamps(true, true);
  });

  await knex.schema.createTable("role_permissions", (table) => {
    table.uuid("roleId").references("id").inTable("roles").onDelete("CASCADE");
    table.uuid("permissionId").references("id").inTable("permissions").onDelete("CASCADE");
    table.primary(["roleId", "permissionId"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema
    .dropTableIfExists("role_permissions")
    .dropTableIfExists("permissions")
    .dropTableIfExists("roles");
}
