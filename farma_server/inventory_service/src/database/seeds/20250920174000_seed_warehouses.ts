// 20250920174000_seed_warehouses.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus data lama
  await knex("warehouses").del();

  // Ambil waktu sekarang (include ms)
  const now = new Date();

  await knex("warehouses").insert([
    {
      id: knex.raw("gen_random_uuid()"),
      warehouse_code: "WH-001",
      warehouse_name: "Gudang Utama Jakarta",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46", // contoh tenant dummy
      address: "Jl. Industri No. 10, Jakarta",
      phone: "+62 21 1234 5678",
      email: "warehouse.jkt@company.com",
      capacity: 1500,
      capacity_unit: "m2",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      warehouse_code: "WH-002",
      warehouse_name: "Gudang Utama Surabaya",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46", // contoh tenant dummy
      address: "Jl. Pelabuhan No. 22, Surabaya",
      phone: "+62 31 9876 5432",
      email: "warehouse.sby@company.com",
      capacity: 1200,
      capacity_unit: "m2",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      warehouse_code: "WH-003",
      warehouse_name: "Gudang Transit Bandung",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46", // contoh tenant dummy
      address: "Jl. Logistik No. 88, Bandung",
      phone: "+62 22 5555 1111",
      email: "warehouse.bdg@company.com",
      capacity: 800,
      capacity_unit: "m2",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      warehouse_code: "WH-004",
      warehouse_name: "Gudang Konsinyasi Medan",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46", // contoh tenant dummy
      address: "Jl. Medan Baru No. 55, Medan",
      phone: "+62 61 2222 3333",
      email: "warehouse.mdn@company.com",
      capacity: 900,
      capacity_unit: "m2",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      warehouse_code: "WH-005",
      warehouse_name: "Gudang Sekunder Bali",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46", // contoh tenant dummy
      address: "Jl. Raya Kuta No. 77, Bali",
      phone: "+62 361 4444 5555",
      email: "warehouse.bali@company.com",
      capacity: 600,
      capacity_unit: "m2",
      created_at: now,
      updated_at: now,
    },
  ]);
}
