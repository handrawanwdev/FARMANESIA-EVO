// migrations/20250905073000_create_product_categories.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("product_categories", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()")); // PK

    table.uuid("tenant_id").notNullable()
      .references("id").inTable("tenants").onDelete("CASCADE"); // FK ke tenants

    table.string("name", 255).notNullable(); // nama kategori
    table.string("description", 500).nullable(); // deskripsi kategori
    table.text("color").nullable(); // warna kategori

    table.uuid("parent_id").nullable()
      .references("id").inTable("product_categories").onDelete("SET NULL"); // self-referencing parent

    table.boolean("is_active").defaultTo(true); // aktif / nonaktif
    table.timestamp("created_at").defaultTo(knex.fn.now()); // createdAt

    // index
    table.index(["tenant_id", "name"]);
    table.index(["parent_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("product_categories");
}
