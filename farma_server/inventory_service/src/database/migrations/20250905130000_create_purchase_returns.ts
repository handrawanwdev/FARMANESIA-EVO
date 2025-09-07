// 20250905130000_create_purchase_returns.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // ============================
  // purchase_returns (header)
  // ============================
  const hasPurchaseReturns = await knex.schema.hasTable("purchase_returns");
  if (!hasPurchaseReturns) {
    await knex.schema.createTable("purchase_returns", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()")); 
      // PK unik untuk setiap retur pembelian

      table.uuid("tenant_id").notNullable()
        .references("id").inTable("tenants").onDelete("CASCADE");
      // Identitas tenant (multi-tenant support)

      table.uuid("supplier_id").notNullable()
        .references("id").inTable("suppliers").onDelete("CASCADE");
      // Supplier terkait retur

      table.string("invoice_number");
      // Nomor faktur dari supplier

      table.string("reference_number").notNullable().unique();
      // Nomor referensi retur (misalnya: PR-2025-001)

      table.date("return_date").notNullable();
      // Tanggal retur dilakukan

      table.string("type_return", 100).nullable();
      // Jenis retur, misalnya: "Rusak", "Expired", "Salah Kirim", dll.

      table.enu("status", ["DRAFT", "SENT", "COMPLETED", "CANCELLED"], {
        useNative: true,
        enumName: "purchase_return_status",
      }).defaultTo("DRAFT");
      // Status retur:
      // DRAFT = masih disiapkan
      // SENT = sudah dikirim ke supplier
      // COMPLETED = retur selesai
      // CANCELLED = retur dibatalkan

      table.text("notes");
      // Catatan tambahan (misalnya alasan retur)

      table.uuid("created_by").references("id").inTable("users");
      // User yang membuat retur

      table.timestamps(true, true);
      // created_at & updated_at
    });
  }

  // ============================
  // purchase_return_items (detail)
  // ============================
  const hasPurchaseReturnItems = await knex.schema.hasTable("purchase_return_items");
  if (!hasPurchaseReturnItems) {
    await knex.schema.createTable("purchase_return_items", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      // PK unik untuk setiap item retur

      table.uuid("purchase_return_id").notNullable()
        .references("id").inTable("purchase_returns").onDelete("CASCADE");
      // Relasi ke retur (header)

      table.uuid("product_id").notNullable()
        .references("id").inTable("products").onDelete("CASCADE");
      // Produk yang diretur

      table.string("batch_number");
      // Nomor batch produk (jika ada, untuk tracking)

      table.integer("quantity").notNullable();
      // Jumlah produk yang diretur

      table.decimal("unit_cost", 15, 2);
      // // Harga per unit produk yang diretur

      table.text("reason").nullable();
      // Alasan retur (misal: rusak, expired, salah kirim, dll.)

    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("purchase_return_items");
  await knex.schema.dropTableIfExists("purchase_returns");
  await knex.raw(`DROP TYPE IF EXISTS purchase_return_status`);
}
