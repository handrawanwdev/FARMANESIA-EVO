// migrations/20250912100000_create_customer_group_members.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("customer_group_members", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.uuid("customer_id").notNullable()
      .references("id")
      .inTable("customers")
      .onDelete("CASCADE"); // hapus otomatis kalau customer dihapus

    table.uuid("customer_groups_id").notNullable()
      .references("id")
      .inTable("customer_groups")
      .onDelete("CASCADE"); // hapus otomatis kalau group dihapus

    table.timestamps(true, true);

    // optional: supaya tidak ada duplikat customer di group yang sama
    table.unique(["customer_id", "customer_groups_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("customer_group_members");
}
