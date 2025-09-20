// 20250920181000_seed_permissions.ts

import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  await knex("permissions").del();

  const now = new Date();

  await knex("permissions").insert([
    // Dashboard
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat dashboard",
      group: "Dashboard",
      created_at: now,
      updated_at: now,
    },

    // Inventaris
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat inventaris",
      group: "Inventaris",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Edit",
      description: "Mengedit data inventaris",
      group: "Inventaris",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Hapus",
      description: "Menghapus data inventaris",
      group: "Inventaris",
      created_at: now,
      updated_at: now,
    },

    // Kasir & Penjualan
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat kasir & penjualan",
      group: "Kasir & Penjualan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Edit",
      description: "Mengedit transaksi penjualan",
      group: "Kasir & Penjualan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Kelola",
      description: "Mengelola kasir & penjualan",
      group: "Kasir & Penjualan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Batalkan",
      description: "Membatalkan transaksi penjualan",
      group: "Kasir & Penjualan",
      created_at: now,
      updated_at: now,
    },

    // Resep & Racikan
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat resep & racikan",
      group: "Resep & Racikan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Edit",
      description: "Mengedit resep & racikan",
      group: "Resep & Racikan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Menyetujui",
      description: "Menyetujui resep & racikan",
      group: "Resep & Racikan",
      created_at: now,
      updated_at: now,
    },

    // Pelanggan
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat pelanggan",
      group: "Pelanggan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Edit",
      description: "Mengedit data pelanggan",
      group: "Pelanggan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Hapus",
      description: "Menghapus data pelanggan",
      group: "Pelanggan",
      created_at: now,
      updated_at: now,
    },

    // Pembelian
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat pembelian",
      group: "Pembelian",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Buat Baru",
      description: "Membuat data pembelian baru",
      group: "Pembelian",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Menyetujui",
      description: "Menyetujui pembelian",
      group: "Pembelian",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Terima Barang",
      description: "Menerima barang pembelian",
      group: "Pembelian",
      created_at: now,
      updated_at: now,
    },

    // Keuangan
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat keuangan",
      group: "Keuangan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Edit",
      description: "Mengedit data keuangan",
      group: "Keuangan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Menyetujui",
      description: "Menyetujui transaksi keuangan",
      group: "Keuangan",
      created_at: now,
      updated_at: now,
    },

    // Billing & Subscription
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat billing & subscription",
      group: "Billing & Subscription",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Kelola",
      description: "Mengelola billing & subscription",
      group: "Billing & Subscription",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Menyetujui",
      description: "Menyetujui billing & subscription",
      group: "Billing & Subscription",
      created_at: now,
      updated_at: now,
    },

    // Persetujuan & Otorisasi
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat persetujuan & otorisasi",
      group: "Persetujuan & Otorisasi",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Buat Baru",
      description: "Membuat persetujuan baru",
      group: "Persetujuan & Otorisasi",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Menyetujui",
      description: "Menyetujui otorisasi",
      group: "Persetujuan & Otorisasi",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Kelola",
      description: "Mengelola persetujuan & otorisasi",
      group: "Persetujuan & Otorisasi",
      created_at: now,
      updated_at: now,
    },

    // Laporan
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat laporan",
      group: "Laporan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Export Data",
      description: "Export data laporan",
      group: "Laporan",
      created_at: now,
      updated_at: now,
    },

    // Pengaturan
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Lihat",
      description: "Akses melihat pengaturan",
      group: "Pengaturan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Edit",
      description: "Mengedit pengaturan",
      group: "Pengaturan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Kelola",
      description: "Mengelola pengaturan",
      group: "Pengaturan",
      created_at: now,
      updated_at: now,
    },
    {
      id: knex.raw("gen_random_uuid()"),
      name: "Kelola",
      description: "Mengelola fitur tambahan di pengaturan",
      group: "Pengaturan",
      created_at: now,
      updated_at: now,
    },
  ]);
}
