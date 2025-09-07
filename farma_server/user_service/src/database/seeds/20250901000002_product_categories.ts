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
      id: "0199244c-5985-7db8-9103-6fed2211ce7f",
      name: "Obat Keras",
      code: "CAT-OBK",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199244c-5985-730f-b5dc-5d99605fe705",
      name: "Alat Kesehatan",
      code: "CAT-AKS",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199244c-5985-7919-b33c-e1b820d2f8f3",
      name: "Vitamin dan Suplemen",
      code: "CAT-VIT",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199244c-5985-756e-a793-9c79fa48cfea",
      name: "Perawatan Pribadi",
      code: "CAT-PRP",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199244c-5985-794b-857a-6a18651d77c2",
      name: "Produk Bayi",
      code: "CAT-PBY",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199244c-5985-7b17-bcba-1301b669df77",
      name: "Obat Tradisional",
      code: "CAT-OTT",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
