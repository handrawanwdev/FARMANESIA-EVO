import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  await knex("product_categories").del();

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
    {
      id: "51991e68-bbf7-7857-9ca7-264af46a2c4c",
      name: "Produk Bayi",
      code: "CAT-PBY",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "61991e68-bbf7-7857-9ca7-264af46a2c4c",
      name: "Obat Tradisional",
      code: "CAT-OTT",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
