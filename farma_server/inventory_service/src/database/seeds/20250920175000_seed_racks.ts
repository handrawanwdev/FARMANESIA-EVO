// 20250920175000_seed_racks.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus data lama
  await knex("racks").del();

  // Ambil waktu sekarang (include ms)
  const now = new Date();

  await knex("racks").insert([
    {
      id: knex.raw("gen_random_uuid()"),
      rack_code: "RACK-001",
      rack_name: "Rak Pendingin",
      warehouse_id: knex.raw("(SELECT id FROM warehouses WHERE warehouse_code = 'WH-001' LIMIT 1)"),
      floor_number: 1,
      capacity: 100,
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      rack_code: "RACK-002",
      rack_name: "Rak Obat Kering",
      warehouse_id: knex.raw("(SELECT id FROM warehouses WHERE warehouse_code = 'WH-001' LIMIT 1)"),
      floor_number: 1,
      capacity: 200,
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      rack_code: "RACK-003",
      rack_name: "Rak Cairan Kimia",
      warehouse_id: knex.raw("(SELECT id FROM warehouses WHERE warehouse_code = 'WH-002' LIMIT 1)"),
      floor_number: 2,
      capacity: 150,
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      rack_code: "RACK-004",
      rack_name: "Rak Bahan Baku",
      warehouse_id: knex.raw("(SELECT id FROM warehouses WHERE warehouse_code = 'WH-003' LIMIT 1)"),
      floor_number: 1,
      capacity: 120,
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      rack_code: "RACK-005",
      rack_name: "Rak Suku Cadang",
      warehouse_id: knex.raw("(SELECT id FROM warehouses WHERE warehouse_code = 'WH-004' LIMIT 1)"),
      floor_number: 3,
      capacity: 80,
      created_at: now,
      updated_at: now,
    },
  ]);
}
