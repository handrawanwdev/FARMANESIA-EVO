// 20250921211500_create_schedule_swap_requests.ts

import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Buat enum untuk status swap
  await knex.raw(`
    CREATE TYPE schedule_swap_status_enum AS ENUM ('pending', 'approved', 'rejected');
  `);

  // Buat table schedule_swap_requests
  await knex.schema.createTable("schedule_swap_requests", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("requester_id")
      .notNullable()
      .references("id")
      .inTable("employees")
      .onDelete("CASCADE");
    table
      .uuid("target_employee_id")
      .notNullable()
      .references("id")
      .inTable("employees")
      .onDelete("CASCADE");
    table
      .uuid("requester_schedule_id")
      .notNullable()
      .references("id")
      .inTable("schedules")
      .onDelete("CASCADE");
    table
      .uuid("target_schedule_id")
      .notNullable()
      .references("id")
      .inTable("schedules")
      .onDelete("CASCADE");
    table.text("reason");
    table
      .specificType("status", "schedule_swap_status_enum")
      .defaultTo("pending");
    table
      .timestamp("created_at", { useTz: true })
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("schedule_swap_requests");
  await knex.raw(`DROP TYPE IF EXISTS schedule_swap_status_enum;`);
}
