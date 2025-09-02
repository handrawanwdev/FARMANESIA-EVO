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
      id: uuidv4(),
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'ADMIN',
      status: 'active',
      emailVerified: new Date(),
      workLocation: 'Head Office',
      image: null,
      lastLogin: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: uuidv4(),
      name: 'Doctor John',
      email: 'doctor@example.com',
      password: hashedPassword,
      role: 'DOCTOR',
      status: 'active',
      workLocation: 'Clinic A',
      image: null,
      lastLogin: null,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: uuidv4(),
      name: 'Cashier Jane',
      email: 'cashier@example.com',
      password: hashedPassword,
      role: 'CASHIER',
      status: 'pending',
      workLocation: 'Pharmacy B',
      image: null,
      lastLogin: null,
      created_at: new Date(),
      updated_at: new Date()
    }
  ]);
}
