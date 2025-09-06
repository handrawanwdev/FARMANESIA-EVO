// seeds/01_users.js
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus data lama dulu
  await knex('users').del();

  // Hash password contoh
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Insert data dummy
  await knex('users').insert([
    {
      id: "01991e68-bbf7-70f2-8ccb-0ea314f23acb",
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'ADMIN',
      status: 'active',
      email_verified: new Date(),
      work_location: 'Head Office',
      image: null,
      last_login: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: "01991e68-bbf7-765a-a07a-3d7f023caa5c",
      name: 'Regular User',
      email: 'regular@example.com',
      password: hashedPassword,
      role: 'USER',
      status: 'active',
      email_verified: new Date(),
      work_location: 'Branch Office',
      image: null,
      last_login: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: "01991e68-bbf7-785a-9ca7-264af46a2c4c",
      name: 'Pharmacist User',
      email: 'pharmacist@example.com',
      password: hashedPassword,
      role: 'PHARMACIST',
      status: 'active',
      email_verified: new Date(),
      work_location: 'Pharmacy C',
      image: null,
      last_login: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    }
  ]);
}
