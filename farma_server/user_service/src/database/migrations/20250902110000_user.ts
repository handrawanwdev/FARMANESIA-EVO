import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const usersExists = await knex.schema.hasTable("users");
  if (!usersExists) {
    await knex.schema.createTable("users", function (table) {
      // table.uuid('id').primary().defaultTo(knex.raw('(UUID())')); // MySQL / MariaDB
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()")); // PostgreSQL

      table.string("name").notNullable();
      table.string("email").notNullable().unique();
      table.string("password").notNullable();

      table
        .enu("role", [
          "USER",
          "ADMIN",
          "SUPER_ADMIN",
          "ADMIN_OPERASIONAL",
          "PHARMACIST",
          "DOCTOR",
          "CASHIER",
          "MANAGER",
        ])
        .notNullable()
        .defaultTo("USER");

      table
        .enu("status", ["active", "inactive", "pending", "suspended"])
        .defaultTo("active");

      table.timestamp("email_verified", { useTz: true });
      table.string("work_location");
      table.string("image");
      table.timestamp("last_login", { useTz: true });

      table.timestamps(true, true); // created_at & updated_at otomatis
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('users');
}
