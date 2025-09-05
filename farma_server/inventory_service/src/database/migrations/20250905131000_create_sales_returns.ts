// 20250905131000_create_sales_returns.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // ============================
  // sales_returns (header)
  // ============================
  const hasSalesReturns = await knex.schema.hasTable("sales_returns");
  if (!hasSalesReturns) {
    await knex.schema.createTable("sales_returns", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()")); 
      // PK unik untuk setiap retur penjualan

      table.uuid("tenant_id").notNullable()
        .references("id").inTable("tenants").onDelete("CASCADE");
      // Identitas tenant (multi-tenant support)

      table.uuid("customer_id")
        .references("id").inTable("customers").onDelete("SET NULL");
      // Customer yang mengembalikan barang (optional kalau sistem punya tabel customers)

      table.string("reference_number").notNullable().unique();
      // Nomor referensi retur (misalnya: SR-2025-001)

      table.date("return_date").notNullable();
      // Tanggal retur dilakukan

      table.enu("status", ["DRAFT", "APPROVED", "COMPLETED", "CANCELLED"], {
        useNative: true,
        enumName: "sales_return_status",
      }).defaultTo("DRAFT");
      // Status retur:
      // DRAFT = retur masih disiapkan
      // APPROVED = retur disetujui oleh admin/manager
      // COMPLETED = retur sudah diproses (barang diterima & stok diupdate)
      // CANCELLED = retur dibatalkan

      table.text("notes");
      // Catatan tambahan terkait retur

      table.uuid("created_by").references("id").inTable("users");
      // User yang membuat retur

      table.timestamps(true, true);
      // created_at & updated_at
    });
  }

  // ============================
  // sales_return_items (detail)
  // ============================
  const hasSalesReturnItems = await knex.schema.hasTable("sales_return_items");
  if (!hasSalesReturnItems) {
    await knex.schema.createTable("sales_return_items", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()")); 
      // PK unik untuk setiap item retur

      table.uuid("sales_return_id").notNullable()
        .references("id").inTable("sales_returns").onDelete("CASCADE");
      // Relasi ke retur penjualan (header)

      table.uuid("product_id").notNullable()
        .references("id").inTable("products").onDelete("CASCADE");
      // Produk yang diretur oleh customer

      table.string("batch_number");
      // Nomor batch produk (jika ada, untuk tracking)

      table.date("expiry_date");
      // Tanggal kadaluarsa produk (jika produk farmasi atau makanan)

      table.integer("quantity").notNullable();
      // Jumlah produk yang diretur customer

      table.decimal("unit_price", 15, 2);
      // Harga per unit (harga jual saat transaksi awal)

      table.string("reason");
      // Alasan retur (misalnya: rusak, expired, salah produk, dll.)
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("sales_return_items");
  await knex.schema.dropTableIfExists("sales_returns");
  await knex.raw(`DROP TYPE IF EXISTS sales_return_status`);
}
