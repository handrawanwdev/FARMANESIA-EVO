import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus data lama
  await knex("shifts").del();

  // Insert data dummy
  await knex("shifts").insert([
    {
      id: "c6f8e5c0-4e23-41e1-9a2e-6a02c22d8b11",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      open_time: "2025-05-02 08:00:00",
      close_time: "2025-05-02 13:30:00",
      opening_cash: 1000000,
      closing_cash: 2145000,
      opened_by: "01991e68-bbf7-765a-a07a-3d7f023caa5c", // Aditya buka
      closed_by: "01991e68-bbf7-765a-a07a-3d7f023caa5c", // Aditya tutup
      handover_to: "01991e68-bbf7-785a-9ca7-264af46a2c4c", // Handover ke Dewi
      notes: "Izin pulang untuk acara keluarga (sudah disetujui supervisor)",
      created_at: "2025-05-02 13:31:00",
      updated_at: "2025-05-02 13:31:00",
    },
    {
      id: "9f02731b-1c5a-4d5a-8a44-55b6ac16d7f3",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      open_time: "2025-05-02 13:40:00",
      close_time: "2025-05-02 22:00:00",
      opening_cash: 2145000,
      closing_cash: 3500000,
      opened_by: "01991e68-bbf7-785a-9ca7-264af46a2c4c", // Dewi buka
      closed_by: "01991e68-bbf7-785a-9ca7-264af46a2c4c", // Dewi tutup
      handover_to: null,
      notes: null,
      created_at: "2025-05-02 22:01:00",
      updated_at: "2025-05-02 22:01:00",
    },
  ]);
}
