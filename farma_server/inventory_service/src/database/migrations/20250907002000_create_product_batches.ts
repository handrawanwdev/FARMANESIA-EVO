// migrations/20250907002000_create_product_batches.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("product_batches", (table) => {
    table.uuid("tenant_id").notNullable(); // multi-tenant
    table.uuid("product_id").notNullable()
         .references("id").inTable("products").onDelete("CASCADE");
    table.uuid("racks_id").nullable()
         .references("id").inTable("racks").onDelete("SET NULL");

    table.string("batch_number").notNullable(); // nomor batch dari supplier
    table.date("expiry_date"); // tanggal kadaluarsa
    table.integer("quantity").notNullable(); // stok batch ini
    table.decimal("unit_cost", 15, 2); // harga per unit batch

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.primary(["tenant_id", "product_id", "batch_number"]); // primary key komposit
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("product_batches");
}
