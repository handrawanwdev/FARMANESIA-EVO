// 20250920190000_create_schedules.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // 1. schedules
  await knex.schema.createTable("schedules", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("title", 255).notNullable();
    table.text("description").nullable();
    table.string("location", 255).notNullable();
    table.boolean("all_day").notNullable().defaultTo(false);
    table.string("color", 10).defaultTo("#000000");
    table.text("notes").nullable();
    table.enu("schedule_type", ["single", "range", "recurring"], {
      useNative: true,
      enumName: "schedule_type_enum",
    }).notNullable();
    table.uuid("tenant_id").notNullable().references("id").inTable("tenants").onDelete("CASCADE");

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  // 2. schedule_times
  await knex.schema.createTable("schedule_times", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("schedule_id").notNullable()
      .references("id").inTable("schedules")
      .onDelete("CASCADE");

    table.date("start_date").notNullable();
    table.date("end_date").nullable();
    table.time("start_time").notNullable();
    table.time("end_time").notNullable();

    // repeat_days pakai array text (contoh: ['Mon','Wed','Fri'])
    table.specificType("repeat_days", "text[]").nullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  // 3. schedule_participants
  await knex.schema.createTable("schedule_participants", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("schedule_id").notNullable()
      .references("id").inTable("schedules")
      .onDelete("CASCADE");
    table.uuid("employee_id").notNullable()
      .references("id").inTable("employees")
      .onDelete("CASCADE");

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.unique(["schedule_id", "employee_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("schedule_participants");
  await knex.schema.dropTableIfExists("schedule_times");
  await knex.schema.dropTableIfExists("schedules");
  await knex.raw("DROP TYPE IF EXISTS schedule_type_enum");
}
