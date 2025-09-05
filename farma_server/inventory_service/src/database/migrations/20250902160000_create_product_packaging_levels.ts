// 20250902160000_create_product_packaging_levels.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("product_packaging_levels");
  if (tableExists) {
    return;
  }
  return knex.schema.createTable("product_packaging_levels", (table) => {
    table
      .uuid("id")
      .primary()
      .defaultTo(knex.raw("gen_random_uuid()")); // ID unik

    table
      .uuid("product_id")
      .notNullable()
      .references("id")
      .inTable("products")
      .onDelete("CASCADE"); // Relasi ke produk

    table
      .uuid("parent_id")
      .nullable()
      .references("id")
      .inTable("product_packaging_levels")
      .onDelete("CASCADE"); // Hierarki kemasan

    table.string("name", 100).notNullable(); // Nama kemasan (Box, Pack, PCS)
    table.string("code", 20).notNullable(); // Kode satuan (BOX, PACK, PCS)
    table
      .integer("quantity")
      .notNullable()
      .defaultTo(1); // Jumlah isi per kemasan
    table
      .boolean("is_primary")
      .defaultTo(false); // Menandakan kemasan utama

    table
      .timestamp("created_at")
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at")
      .defaultTo(knex.fn.now());

    // Index untuk optimasi query
    table.index(["product_id"], "idx_packaging_product");
    table.index(["parent_id"], "idx_packaging_parent");
    table.unique(["product_id", "code"], {
      indexName: "idx_product_code",
    }); // Satu produk tidak boleh punya kode kemasan duplikat
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("product_packaging_levels");
}
