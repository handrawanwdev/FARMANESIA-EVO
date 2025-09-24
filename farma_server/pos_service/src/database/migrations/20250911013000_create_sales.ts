// migrations/20250911013000_create_sales.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("sales", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.uuid("tenant_id").notNullable(); // multi tenant support
    table.string("invoice_number").notNullable().unique(); // nomor invoice unik
    table.timestamp("sale_date").defaultTo(knex.fn.now()); // tanggal transaksi

    table.decimal("subtotal", 15, 2).notNullable().defaultTo(0); 
    table.decimal("discount", 15, 2).notNullable().defaultTo(0);
    table.decimal("tax", 15, 2).notNullable().defaultTo(0);
    table.decimal("total", 15, 2).notNullable().defaultTo(0);

    table.string("payment_method").notNullable(); // cash, card, e-wallet, dll
    table.string("status").notNullable().defaultTo("completed"); 
    // contoh: draft, pending, completed, cancelled

    table.uuid("customer_id").nullable()
      .references("id").inTable("customers").onDelete("SET NULL");

    table.uuid("created_by").notNullable()
      .references("id").inTable("users").onDelete("CASCADE");

    table.uuid("employee_id").notNullable()
      .references("id").inTable("employees").onDelete("CASCADE");

    table.timestamps(true, true); // created_at & updated_at
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("sales");
}
