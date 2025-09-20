// 20250920183000_seed_role_permissions.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus data lama
  await knex("role_permissions").del();

  // Ambil semua roles & permissions
  const roles = await knex("roles").select("id", "name");
  const permissions = await knex("permissions").select("id", "name", "group");

  const now = new Date();

  const roleMap: Record<string, string> = {};
  roles.forEach(r => {
    roleMap[r.name] = r.id;
  });

  const permMap: Record<string, string[]> = {};
  permissions.forEach(p => {
    const key = `${p.group}:${p.name}`;
    permMap[key] = [p.id];
  });

  // 🔑 Mapping role → permissions
  const mappings: { role: string; perms: string[] }[] = [
    {
      role: "Super Admin",
      perms: permissions.map(p => p.id), // semua akses
    },
    {
      role: "Apoteker",
      perms: permissions
        .filter(p => ["Inventaris", "Resep & Racikan"].includes(p.group))
        .map(p => p.id),
    },
    {
      role: "Asisten Apoteker",
      perms: permissions
        .filter(p => p.group === "Inventaris")
        .map(p => p.id),
    },
    {
      role: "Kasir",
      perms: permissions
        .filter(p => p.group === "Kasir & Penjualan")
        .map(p => p.id),
    },
    {
      role: "Inventory",
      perms: permissions
        .filter(p => p.group === "Inventaris")
        .map(p => p.id),
    },
    {
      role: "Manajer",
      perms: permissions
        .filter(p => ["Inventaris", "Keuangan", "Laporan"].includes(p.group))
        .map(p => p.id),
    },
  ];

  // Insert relasi
  const inserts = mappings.flatMap(m =>
    m.perms.map(pid => ({
      role_id: roleMap[m.role],
      permission_id: pid,
    }))
  );

  await knex("role_permissions").insert(inserts);
}
