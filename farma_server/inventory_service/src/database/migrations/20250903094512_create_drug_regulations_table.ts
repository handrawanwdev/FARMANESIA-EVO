// 20250903094512_create_drug_regulations_table.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("drug_regulations");
  if (tableExists) {
    return;
  }
  return knex.schema.createTable("drug_regulations", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("product_id")
      .notNullable()
      .references("id")
      .inTable("products")
      .onDelete("CASCADE"); // kalau produk dihapus, regulasinya ikut terhapus

    table.string("drug_class", 100).notNullable(); 
    // contoh: 'Obat Bebas', 'Obat Keras', 'Wajib Resep Dokter'

    table.text("requirements").nullable(); 
    // syarat penjualan, contoh: 'Bisa dibeli bebas tanpa resep dokter'

    table.text("storage_requirements").nullable(); 
    // contoh: 'Simpan pada suhu ruangan, hindari sinar matahari langsung'

    table.boolean("requires_prescription").defaultTo(false); 
    // true = wajib resep dokter

    table.boolean("is_active").defaultTo(true);

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table
      .timestamp("updated_at")
      .defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("drug_regulations");
}
