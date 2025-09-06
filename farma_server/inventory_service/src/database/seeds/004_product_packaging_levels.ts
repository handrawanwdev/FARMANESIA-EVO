// seeds/004_product_packaging_levels.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // hapus data lama
  await knex("product_packaging_levels").del();

  await knex("product_packaging_levels").insert([
    {
      id: "01991e8f-0cd4-7e30-80e4-3830592b987b",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb55", // Paracetamol 500mg
      parent_id: null,
      name: "Box",
      code: "BOX",
      quantity: 10,
      is_primary: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e8f-0cd4-7e30-80e4-3830592b987c",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb55", // Paracetamol 500mg
      parent_id: "01991e8f-0cd4-7e30-80e4-3830592b987b", // Box
      name: "Pack",
      code: "PACK",
      quantity: 5,
      is_primary: false,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e8f-0cd4-7e30-80e4-3830592b987d",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb55", // Paracetamol 500mg
      parent_id: "01991e8f-0cd4-7e30-80e4-3830592b987c", // Pack
      name: "PCS",
      code: "PCS",
      quantity: 1,
      is_primary: false,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e8f-0cd4-7e30-80e4-3830592b987e",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb56", // Vitamin C 1000mg
      parent_id: null,
      name: "Box",
      code: "BOX",
      quantity: 20,
      is_primary: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e8f-0cd4-7e30-80e4-3830592b987f",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb56", // Vitamin C 1000mg
      parent_id: "01991e8f-0cd4-7e30-80e4-3830592b987e", // Box
      name: "Pack",
      code: "PACK",
      quantity: 10,
      is_primary: false,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e8f-0cd4-7e30-80e4-3830592b9880",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb56", // Vitamin C 1000mg
      parent_id: "01991e8f-0cd4-7e30-80e4-3830592b987f", // Pack
      name: "PCS",
      code: "PCS",
      quantity: 1,
      is_primary: false,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e8f-0cd4-7e30-80e4-3830592b9881",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb57", // Hand Sanitizer 250ml
      parent_id: null,
      name: "Bottle",
      code: "BOTTLE",
      quantity: 1,
      is_primary: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
