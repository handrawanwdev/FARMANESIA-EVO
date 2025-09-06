// seeds/003_product_prices.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // hapus data lama
  await knex("product_prices").del();

  await knex("product_prices").insert([
    {
      id: "01991e89-685b-7e8d-bc0d-1c2077fd004d",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb55", // Paracetamol 500mg
      customer_group_id: "0199151a-6bdc-7bdc-a30d-4489b3357164", // Reguler
      base_price: 100.00,
      discount_percent: 10.0,
      final_price: 90.00, // Akan dihitung otomatis oleh trigger
    },
    {
      id: "01991e89-685b-7e8d-bc0d-1c2077fd004e",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb56", // Vitamin C 1000mg
      customer_group_id: "0199151a-6bdc-7262-be3a-c43273a10734", // Member
      base_price: 150.00,
      discount_percent: 15.0,
      final_price: 127.50,
    },
    {
      id: "01991e89-685b-7e8d-bc0d-1c2077fd004f",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb57", // Hand Sanitizer 250ml
      customer_group_id: "0199151a-6bdc-70e3-b751-427a79646548", // Grosir
      base_price: 50.00,
      discount_percent: 5.0,
      final_price: 47.50,
    },
    {
      id: "01991e89-685b-7e8d-bc0d-1c2077fd0050",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb55", // Paracetamol 500mg
      customer_group_id: "0199151a-6bdc-7bea-9719-8142041b16ba", // Reseller
      base_price: 100.00,
      discount_percent: 20.0,
      final_price: 80.00,
    },
    {
      id: "01991e89-685b-7e8d-bc0d-1c2077fd0051",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb56", // Vitamin C 1000mg
      customer_group_id: "0199151a-6bdc-740b-b0a6-798772f30454", // VIP
      base_price: 150.00,
      discount_percent: 25.0,
      final_price: 112.50,
    },
  ]);
}
