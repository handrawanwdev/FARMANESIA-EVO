// seeds/02_drug_regulations.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // hapus data lama
  await knex("drug_regulations").del();

  await knex("drug_regulations").insert([
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fb55",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
      drug_class: "Obat Bebas",
      requirements: "Bisa dibeli bebas tanpa resep dokter",
      storage_requirements: "Simpan pada suhu ruangan, hindari sinar matahari langsung",
      requires_prescription: false,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fb56",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb56",
      drug_class: "Obat Keras",
      requirements: "Wajib pengawasan apoteker",
      storage_requirements: "Simpan pada suhu di bawah 25°C",
      requires_prescription: true,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: "01991e77-d925-79c2-b342-1cf8c493fb57",
      product_id: "01991e77-d925-79c2-b342-1cf8c493fb57",
      drug_class: "Wajib Resep Dokter",
      requirements: "Penjualan hanya dengan resep dokter",
      storage_requirements: "Simpan di tempat sejuk, jauh dari jangkauan anak-anak",
      requires_prescription: true,
      is_active: true,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
