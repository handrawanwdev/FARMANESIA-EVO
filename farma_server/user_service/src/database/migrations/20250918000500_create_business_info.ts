// migrations/20250918000500_create_business_info.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("business_info", (table) => {
    table
      .uuid("id")
      .defaultTo(knex.raw("gen_random_uuid()"))
      .primary();

    // Informasi bisnis
    table.string("name", 200).notNullable();   // Nama Bisnis
    table.string("npwp", 50).unique();         // NPWP
    table.text("address").notNullable();       // Alamat
    table.string("phone", 30).notNullable();   // Telepon
    table.string("email", 150).notNullable();  // Email
    table.string("website", 150);              // Website

    // Preferensi sistem
    table.string("currency", 50).defaultTo("Rupiah (Rp)");
    table.string("language", 50).defaultTo("id"); // bisa pakai kode ISO misalnya 'id'
    table.string("timezone", 100).defaultTo("Asia/Jakarta");
    table.string("theme", 50).defaultTo("Merah-Oranye");
    table.uuid("tenant_id").notNullable(); // Relasi ke tenant
    
    // Foreign keys
    table.foreign("tenant_id").references("id").inTable("tenants").onDelete("CASCADE"); 

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("business_info");
}
