// 20250920180000_seed_roles.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus data lama
  await knex("roles").del();

  const now = new Date();

  await knex("roles").insert([
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Super Admin",
      description: "Akses penuh ke seluruh fitur sistem",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Apoteker",
      description: "Manajemen obat dan resep",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Asisten Apoteker",
      description: "Membantu apoteker dalam pengelolaan obat",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Kasir",
      description: "Mengelola transaksi penjualan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Inventory",
      description: "Pengelolaan stok dan persediaan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Manajer",
      description: "Pengawasan operasional apotek",
      created_at: now,
      updated_at: now,
    },
  ]);
}
