// migrations/20250902124500_create_suppliers.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTableIfNotExists("suppliers", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("uuid_generate_v4()"));

    table
      .uuid("tenant_id")
      .notNullable()
      .references("id")
      .inTable("tenants")
      .onDelete("CASCADE");

    table.string("supplier_code", 50).notNullable().unique();
    table.string("name", 255).notNullable();
    table.string("company_name", 255).nullable();
    table.string("contact_person", 255).nullable();
    table.string("email", 255).nullable();
    table.string("phone", 50).nullable();
    table.string("mobile", 50).nullable();
    table.string("fax", 50).nullable();
    table.string("website", 255).nullable();
    table.text("address").nullable();
    table.string("city", 100).nullable();
    table.string("state", 100).nullable();
    table.string("postal_code", 20).nullable();
    table.string("country", 100).notNullable().defaultTo("Indonesia");
    table.string("tax_id", 50).nullable();
    table.string("bank_name", 255).nullable();
    table.string("bank_account_number", 100).nullable();
    table.string("bank_account_name", 255).nullable();
    table.string("payment_terms", 100).defaultTo("Net 30");

    table.decimal("credit_limit", 15, 2).defaultTo(0.0);
    table.string("currency", 3).notNullable().defaultTo("IDR");
    table.integer("lead_time_days").notNullable().defaultTo(7);
    table.decimal("minimum_order_amount", 15, 2).notNullable().defaultTo(0.0);
    table.decimal("discount_percentage", 5, 2).notNullable().defaultTo(0.0);

    table
      .enu("status", ["active", "inactive", "suspended", "blacklisted"], {
        useNative: true,
        enumName: "supplier_status_enum",
      })
      .notNullable()
      .defaultTo("active");

    table.decimal("rating", 3, 2).nullable();
    table.text("notes").nullable();

    table
      .uuid("created_by")
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    table.timestamp("last_order_date").nullable();
    table.integer("total_orders").notNullable().defaultTo(0);
    table.decimal("total_amount", 15, 2).notNullable().defaultTo(0.0);

    // timestamps
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());

    // indexes
    table.index(["tenant_id"]);
    table.index(["supplier_code"]);
    table.index(["name"]);
    table.index(["status"]);
    table.index(["email"]);
    table.index(["tenant_id", "status"]);
    table.index(["tenant_id", "name"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("suppliers");
  await knex.raw(`DROP TYPE IF EXISTS supplier_status_enum`); // drop enum kalau ada
}
