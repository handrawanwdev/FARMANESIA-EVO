// 20251002000003_create_expense.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('finance_expense', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('description', 255).notNullable();
    table.date('date').notNullable();
    table.decimal('amount', 15, 2).notNullable();
    table.string('reference', 100).nullable();
    table.text('note').nullable();
    table
      .uuid('category_id')
      .references('id')
      .inTable('finance_category')
      .onDelete('SET NULL');
    table.string('payment_method', 50).notNullable();
    table.text('receipt_file').nullable();
    table.timestamps(true, true); // created_at & updated_at
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('finance_expense');
}
