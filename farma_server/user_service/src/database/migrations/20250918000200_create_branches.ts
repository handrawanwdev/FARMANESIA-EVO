// migrations/20250918000200_create_branches.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("branches", (table) => {
    table.uuid("id").defaultTo(knex.raw("gen_random_uuid()")).primary();

    table.string("name", 150).notNullable(); // Nama Cabang
    table.text("address").notNullable(); // Alamat Lengkap
    table.string("phone", 20); // Telepon
    table.string("email", 150).unique(); // Email

    // Apoteker penanggung jawab → relasi ke employees
    table
      .uuid("responsible_pharmacist_id")
      .references("id")
      .inTable("employees")
      .onDelete("SET NULL");

    // Hierarki cabang (self reference)
    table
      .uuid("parent_id")
      .nullable()
      .references("id")
      .inTable("branches")
      .onDelete("SET NULL");

    table.uuid("tenant_id").notNullable(); // Relasi ke tenant

    // Foreign keys
    table
      .foreign("tenant_id")
      .references("id")
      .inTable("tenants")
      .onDelete("CASCADE");

    table.string("operational_hours", 50); // Jam Operasional

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("branches");
}
