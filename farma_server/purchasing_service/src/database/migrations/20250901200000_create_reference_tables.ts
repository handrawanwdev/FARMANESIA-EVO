// migrations/20250901200000_create_reference_tables.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

  const tableExists = await knex.schema.hasTable("products");
  if (tableExists) {
    return;
  }

  await knex.schema.createTable("products", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()")); // Primary key produk
    table.uuid("tenant_id").notNullable(); // Relasi ke tenant (multi-tenant support)

    table.string("name", 255).notNullable(); // Nama produk
    table.string("sku", 100).notNullable(); // SKU unik per tenant
    table.string("barcode", 100).nullable(); // Barcode opsional (EAN/UPC/QR)
    table.string("brand", 255).nullable(); // Merk / Brand produk
    table.string("product_type", 50).defaultTo("generic"); // Jenis produk (Generic, Branded, dll.)
    table.text("description").nullable(); // Deskripsi lengkap produk
    table.string("image_url", 500).nullable(); // URL atau path gambar produk

    table.uuid("category_id").nullable(); // Relasi ke kategori produk
    table.uuid("manufacturer_id").nullable(); // Relasi ke pabrikan
    table.uuid("supplier_id").nullable(); // Relasi ke supplier produk

    table.integer("min_stock").defaultTo(0); // Minimal stok (untuk re-order alert)
    table.integer("max_stock").defaultTo(0); // Maksimal stok (jika ada pembatasan gudang)
    table.string("unit", 50).notNullable(); // Satuan (pcs, box, kg, dll.)

    table.boolean("requires_batch").defaultTo(false); // Apakah produk butuh batch number
    table.boolean("requires_expiry").defaultTo(false); // Apakah produk punya tanggal kadaluarsa
    table.boolean("is_active").defaultTo(true); // Status aktif / nonaktif

    // Timestamps
    table.timestamp("created_at").defaultTo(knex.fn.now()); // Waktu dibuat
    table.timestamp("updated_at").defaultTo(knex.fn.now()); // Waktu terakhir diupdate
    table.timestamp("deleted_at").nullable().defaultTo(null); // Soft delete (null = belum dihapus)

    // Foreign keys
    table
      .foreign("tenant_id")
      .references("id")
      .inTable("tenants")
      .onDelete("CASCADE");
    table
      .foreign("category_id")
      .references("id")
      .inTable("product_categories")
      .onDelete("SET NULL");
    table
      .foreign("manufacturer_id")
      .references("id")
      .inTable("manufacturers")
      .onDelete("SET NULL");
    table
      .foreign("supplier_id")
      .references("id")
      .inTable("suppliers")
      .onDelete("SET NULL");

    // Unique & Index
    table.unique(["tenant_id", "sku"], { indexName: "uq_products_tenant_sku" });
    table.index(["tenant_id", "is_active"], "idx_products_tenant_active");
    table.index(["sku"], "idx_products_sku");
    table.index(["barcode"], "idx_products_barcode");
    table.index(["category_id"], "idx_products_category");
    table.index(["brand"], "idx_products_brand");
  });

  // Trigger untuk auto-update updated_at
  await knex.raw(`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $$ language 'plpgsql';
  `);

  await knex.raw(`
    CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
  `);

   // purchase_receipts (header)
  // ============================
  const hasTablePurchaseReceipts = await knex.schema.hasTable("purchase_receipts");
  if (hasTablePurchaseReceipts) {
    return;
  }
  await knex.schema.createTable("purchase_receipts", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    // PK unik untuk setiap penerimaan barang dari supplier

    table.uuid("tenant_id").notNullable()
      .references("id").inTable("tenants").onDelete("CASCADE");

    table.uuid("supplier_id").notNullable()
      .references("id").inTable("suppliers").onDelete("CASCADE");

    table.uuid("purchase_order_id")
      .references("id").inTable("purchase_orders").onDelete("SET NULL");
    // Opsional: relasi ke Purchase Order

    table.string("reference_number").notNullable().unique();
    // Nomor referensi penerimaan (internal system) misalnya: PRC-2025-001

    table.string("delivery_order_number");
    // Nomor DO (Delivery Order / Surat Jalan) dari supplier

    table.string("invoice_number");
    // Nomor faktur dari supplier

    table.date("invoice_date");
    // Tanggal faktur dari supplier

    table.date("receipt_date").notNullable();
    // Tanggal penerimaan barang

    table.enu("status", ["DRAFT", "RECEIVED", "COMPLETED", "CANCELLED"], {
      useNative: true,
      enumName: "purchase_receipt_status",
    }).defaultTo("DRAFT");

    table.text("notes");

    table.uuid("created_by").references("id").inTable("users");

    table.timestamps(true, true);
  });

  // ============================
  // purchase_receipt_items (detail)
  // ============================
  const hasTablePurchaseReceiptItems = await knex.schema.hasTable("purchase_receipt_items");
  if (hasTablePurchaseReceiptItems) {
    return;
  }
  await knex.schema.createTable("purchase_receipt_items", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table.uuid("purchase_receipt_id").notNullable()
      .references("id").inTable("purchase_receipts").onDelete("CASCADE");

    table.uuid("product_id").notNullable()
      .references("id").inTable("products").onDelete("CASCADE");

    table.uuid("location_id").notNullable()
      .references("id").inTable("locations");

    table.string("batch_number");
    table.date("expiry_date");

    table.integer("quantity").notNullable();
    table.decimal("unit_cost", 15, 2);

    table.text("reason");
    // kalau ada catatan misalnya "10 pcs reject, 90 pcs diterima"
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`DROP TRIGGER IF EXISTS trg_products_updated_at ON products;`);
  await knex.raw(`DROP FUNCTION IF EXISTS update_updated_at_column;`);
  return knex.schema.dropTableIfExists("products");
}
