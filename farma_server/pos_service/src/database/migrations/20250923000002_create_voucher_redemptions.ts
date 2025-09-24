import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("promotion_redemptions", (table) => {
    table.uuid("id").primary();
    table.uuid("tenant_id").notNullable(); // tenant reference
    table.uuid("promotion_id").notNullable().references("id").inTable("promotions").onDelete("CASCADE");
    table.uuid("sale_id").notNullable().references("id").inTable("sales").onDelete("CASCADE");
    table.uuid("customer_id").nullable().references("id").inTable("customers").onDelete("SET NULL");
    table.timestamp("redeemed_at").defaultTo(knex.fn.now());
    table.decimal("discount_amount", 14, 2).notNullable(); // nominal diskon yang diterapkan
    table.jsonb("extra_data").nullable(); // kalau mau simpan info tambahan
    table.timestamps(true, true); // created_at & updated_at
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("promotion_redemptions");
}
