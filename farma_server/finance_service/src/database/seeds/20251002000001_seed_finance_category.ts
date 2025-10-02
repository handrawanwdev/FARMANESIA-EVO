// 20251002000001_seed_finance_category.ts
import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Hapus semua data dulu
  await knex('finance_category').del();

  // Insert data contoh
  await knex('finance_category').insert([
    { name: 'Income', description: 'All types of income' },
    { name: 'Expense', description: 'All types of expenses' },
    { name: 'Investment', description: 'Investments and returns' },
    { name: 'Savings', description: 'Savings and deposits' },
    { name: 'Loan', description: 'Loans and borrowings' },
    { name: 'Other', description: 'Miscellaneous finance category' },
  ]);
}
