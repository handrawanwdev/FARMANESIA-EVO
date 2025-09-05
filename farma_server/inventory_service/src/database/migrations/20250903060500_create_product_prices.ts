// migrations/20250903060500_create_product_prices.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const tableExists = await knex.schema.hasTable("product_prices");
  if (tableExists) {
    return;
  }
  await knex.schema.createTable("product_prices", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));

    table
      .uuid("product_id")
      .notNullable()
      .references("id")
      .inTable("products")
      .onDelete("CASCADE");

    table
      .uuid("customer_group_id")
      .notNullable()
      .references("id")
      .inTable("customer_groups")
      .onDelete("CASCADE");

    table.decimal("base_price", 15, 2).notNullable();
    table.decimal("discount_percent", 5, 2).defaultTo(0.0);
    table.decimal("final_price", 15, 2).notNullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.unique(["product_id", "customer_group_id"]);
  });

  await knex.raw(`
    CREATE OR REPLACE FUNCTION calculate_final_price()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.final_price := NEW.base_price * (1 - (NEW.discount_percent / 100));
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  await knex.raw(`
    CREATE TRIGGER trg_product_prices_before_insert
    BEFORE INSERT ON product_prices
    FOR EACH ROW
    EXECUTE FUNCTION calculate_final_price();
  `);

  await knex.raw(`
    CREATE TRIGGER trg_product_prices_before_update
    BEFORE UPDATE ON product_prices
    FOR EACH ROW
    EXECUTE FUNCTION calculate_final_price();
  `);
}

export async function down(knex: Knex): Promise<void> {
  // Drop trigger dulu
  await knex.raw(`DROP TRIGGER IF EXISTS trg_product_prices_before_insert ON product_prices`);
  await knex.raw(`DROP TRIGGER IF EXISTS trg_product_prices_before_update ON product_prices`);
  await knex.raw(`DROP FUNCTION IF EXISTS calculate_final_price()`);

  // Drop tabel
  await knex.schema.dropTableIfExists("product_prices");
}
