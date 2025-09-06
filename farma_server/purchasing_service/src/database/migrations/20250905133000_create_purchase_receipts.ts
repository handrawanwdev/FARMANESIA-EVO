// 20250905133000_create_purchase_receipts.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // ============================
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

    table.string("batch_number"); // nomor batch dari supplier
    table.date("expiry_date"); // tanggal kadaluarsa barang

    table.integer("quantity").notNullable(); // jumlah barang yang diterima
    table.decimal("unit_cost", 15, 2); // biaya per unit

    table.text("reason");
    // kalau ada catatan misalnya "10 pcs reject, 90 pcs diterima"
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("purchase_receipt_items");
  await knex.schema.dropTableIfExists("purchase_receipts");
  await knex.raw(`DROP TYPE IF EXISTS purchase_receipt_status`);
}
