import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("m_users", function (table) {
    // table.uuid('id').primary().defaultTo(knex.raw('(UUID())')); // MySQL / MariaDB
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()')); // PostgreSQL

    table.string('name').notNullable();
    table.string('email').notNullable().unique();
    table.string('password').notNullable();

    table.enu('role', [
      'USER',
      'ADMIN',
      'SUPER_ADMIN',
      'ADMIN_OPERASIONAL',
      'PHARMACIST',
      'DOCTOR',
      'CASHIER',
      'MANAGER'
    ]).notNullable().defaultTo('USER');

    table.enu('status', ['active', 'inactive', 'pending', 'suspended']).defaultTo('active');

    table.timestamp('emailVerified', { useTz: true });
    table.string('workLocation');
    table.string('image');
    table.timestamp('lastLogin', { useTz: true });

    table.timestamps(true, true); // created_at & updated_at otomatis
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('m_users');
}
