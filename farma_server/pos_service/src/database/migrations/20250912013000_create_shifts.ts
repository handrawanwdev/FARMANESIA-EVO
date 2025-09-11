// migrations/20250912013000_create_shifts.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("shifts", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.uuid("tenant_id").notNullable(); // multi tenant support

    // Waktu buka & tutup shift
    table.timestamp("open_time").notNullable();
    table.timestamp("close_time").nullable();

    // Kas awal & akhir
    table.decimal("opening_cash", 15, 2).notNullable().defaultTo(0);
    table.decimal("closing_cash", 15, 2).nullable();

    // User yang buka & tutup shift
    table.uuid("opened_by").notNullable()
      .references("id").inTable("users").onDelete("CASCADE");
    table.uuid("closed_by").nullable()
      .references("id").inTable("users").onDelete("SET NULL");

    // Serah terima ke kasir berikutnya
    table.uuid("handover_to").nullable()
      .references("id").inTable("users").onDelete("SET NULL");

    // Catatan tambahan (misalnya alasan tutup shift lebih awal)
    table.text("notes").nullable();

    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("shifts");
}
