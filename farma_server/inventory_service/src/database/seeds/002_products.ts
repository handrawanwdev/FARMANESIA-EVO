// seeds/002_products.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus data lama dulu (biar tidak dobel)
  await knex("products").del();

  // Insert dummy data
  await knex("products").insert([
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fb55",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46", // contoh tenant dummy
      name: "Paracetamol 500mg",
      sku: "PRC-500-001",
      barcode: "8991234567890",
      brand: "Generic",
      product_type: "medicine",
      description: "Obat pereda nyeri dan penurun panas",
      image_url: "https://example.com/images/paracetamol.png",
      category_id: null,
      manufacturer_id: "01991ec4-47d8-7db2-8973-4e23df0781f3", // PT Kimia Farma
      supplier_id: "01991e68-bbf7-7857-9ca7-264af46a2c4c", // PT Sumber Obat Sehat
      min_stock: 10,
      max_stock: 200,
      unit: "tablet",
      requires_batch: true,
      requires_expiry: true,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fb56",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      name: "Vitamin C 1000mg",
      sku: "VTC-1000-001",
      barcode: "8990987654321",
      brand: "VitHealth",
      product_type: "supplement",
      description: "Vitamin C dosis tinggi untuk daya tahan tubuh",
      image_url: "https://example.com/images/vitc.png",
      category_id: null,
      manufacturer_id: "01991ec4-47d8-7db2-8973-4e23df0781f3", // PT Kimia Farma
      supplier_id: "01991e68-bbf7-7857-9ca7-264af46a2c4c", // PT Sumber Obat Sehat
      min_stock: 20,
      max_stock: 150,
      unit: "tablet",
      requires_batch: false,
      requires_expiry: true,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fb57",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      name: "Hand Sanitizer 250ml",
      sku: "HND-250-001",
      barcode: "8995556667778",
      brand: "CleanCare",
      product_type: "hygiene",
      description: "Hand sanitizer dengan kandungan alkohol 70%",
      image_url: "https://example.com/images/handsanitizer.png",
      category_id: null,
      manufacturer_id: "01991ec4-47d8-7db2-8973-4e23df0781f3", // PT Kimia Farma
      supplier_id: "01991e68-bbf7-7857-9ca7-264af46a2c4c", // PT Sumber Obat Sehat
      min_stock: 30,
      max_stock: 500,
      unit: "bottle",
      requires_batch: false,
      requires_expiry: true,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);

  await knex("product_stocks").del();
  await knex("product_stocks").insert([
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fc01",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb55", // Paracetamol 500mg
      quantity: 100,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fc02",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb56", // Vitamin C 1000mg
      quantity: 200,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fc03",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb57", // Hand Sanitizer 250ml
      quantity: 300,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
