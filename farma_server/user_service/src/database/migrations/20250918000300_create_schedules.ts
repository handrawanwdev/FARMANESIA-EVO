// migrations/20250918000300_create_schedules.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("schedules", (table) => {
    table.uuid("id").defaultTo(knex.raw("gen_random_uuid()")).primary();

    table.string("name", 150).notNullable(); // Nama Jadwal (contoh: Shift Pagi - Apoteker)

    table.time("start_time").notNullable(); // Jam Mulai
    table.time("end_time").notNullable(); // Jam Selesai

    // Hari kerja → simpan array of string ["Senin","Selasa",...]
    table.specificType("work_days", "text[]").notNullable();

    table.uuid("tenant_id").notNullable(); // Relasi ke tenant

    // Foreign keys
    table
      .foreign("tenant_id")
      .references("id")
      .inTable("tenants")
      .onDelete("CASCADE");

    // Relasi ke cabang
    table
      .uuid("branch_id")
      .references("id")
      .inTable("branches")
      .onDelete("CASCADE");

    // Role staff (misalnya Apoteker, Kasir, dll)
    table.string("role", 100).notNullable();

    // Pengaturan tambahan
    table.enum("holiday_policy", ["TUTUP", "BUKA"]).defaultTo("TUTUP"); // Kebijakan tanggal merah
    table
      .enum("overtime_policy", ["STANDAR", "DOUBLE", "CUSTOM"])
      .defaultTo("STANDAR"); // Default = 1.5x (Standar)
    table.enum("placement_policy", ["TETAP", "DINAMIS"]).defaultTo("TETAP");

    // Warna jadwal (untuk UI)
    table.string("color", 20);

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  // Tabel relasi schedule ↔ staff yang bertugas
  await knex.schema.createTable("schedule_assignments", (table) => {
    table.uuid("id").defaultTo(knex.raw("gen_random_uuid()")).primary();

    table
      .uuid("schedule_id")
      .references("id")
      .inTable("schedules")
      .onDelete("CASCADE");

    table
      .uuid("employee_id")
      .references("id")
      .inTable("employees")
      .onDelete("CASCADE");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("schedule_assignments");
  await knex.schema.dropTableIfExists("schedules");
}
