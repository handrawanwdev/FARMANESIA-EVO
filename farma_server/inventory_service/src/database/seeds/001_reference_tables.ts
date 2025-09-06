// seeds/001_reference_tables.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus data lama sesuai urutan FK
  await knex("suppliers").del();
  await knex("manufacturers").del();
  await knex("product_categories").del();
  await knex("tenants").del();

  // 2. Tenants
  await knex("tenants").insert([
    {
      id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      name: "PT Sehat Sentosa",
      code: "TNT-001",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);

  // 3. Product Categories
  await knex("product_categories").insert([
    {
      id: "01991e68-bbf7-7857-9ca7-264af46a2c4c",
      name: "Obat Bebas",
      code: "CAT-OBB",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "11991e68-bbf7-7857-9ca7-264af46a2c4c",
      name: "Obat Keras",
      code: "CAT-OBK",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "21991e68-bbf7-7857-9ca7-264af46a2c4c",
      name: "Alat Kesehatan",
      code: "CAT-AKS",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "31991e68-bbf7-7857-9ca7-264af46a2c4c",
      name: "Vitamin dan Suplemen",
      code: "CAT-VIT",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "41991e68-bbf7-7857-9ca7-264af46a2c4c",
      name: "Perawatan Pribadi",
      code: "CAT-PRP",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);

  // 4. Manufacturers
  await knex("manufacturers").insert([
    {
      id: "01991ec4-47d8-7db2-8973-4e23df0781f3",
      name: "PT Kimia Farma",
      code: "MNF-KF",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);

  // 5. Suppliers
  await knex("suppliers").insert([
    {
      id: "01991e68-bbf7-7857-9ca7-264af46a2c4c",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      supplier_code: "SUP-001",
      name: "PT Sumber Obat Sehat",
      company_name: "Sumber Obat Sehat Group",
      contact_person: "Budi Santoso",
      email: "supplier@example.com",
      phone: "021-555-1234",
      country: "Indonesia",
      payment_terms: "Net 30",
      currency: "IDR",
      created_by: "01991e68-bbf7-70f2-8ccb-0ea314f23acb",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
