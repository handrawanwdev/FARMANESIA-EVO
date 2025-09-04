import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus dulu data lama
  await knex("customer_groups").del();

  // Masukkan data contoh
  await knex("customer_groups").insert([
    {
      id: "0199151a-6bdc-7bdc-a30d-4489b3357164",
      name: "Reguler",
      description: "Harga normal tanpa diskon",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199151a-6bdc-7262-be3a-c43273a10734",
      name: "Member",
      description: "Diskon khusus untuk anggota",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199151a-6bdc-70e3-b751-427a79646548",
      name: "Grosir",
      description: "Diskon untuk pembelian grosir",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199151a-6bdc-7bea-9719-8142041b16ba",
      name: "Reseller",
      description: "Diskon khusus untuk reseller",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "0199151a-6bdc-740b-b0a6-798772f30454",
      name: "VIP",
      description: "Diskon untuk pelanggan VIP",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
// 20250903100000_seed_customer_groups.ts