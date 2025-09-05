// migrations/20250901200000_create_reference_tables.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

  // Tabel Users sudah ada di migrasi sebelumnya
  const usersExists = await knex.schema.hasTable("users");
  if (!usersExists) {
    await knex.schema.createTable("users", function (table) {
      // table.uuid('id').primary().defaultTo(knex.raw('(UUID())')); // MySQL / MariaDB
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()")); // PostgreSQL

      table.string("name").notNullable();
      table.string("email").notNullable().unique();
      table.string("password").notNullable();

      table
        .enu("role", [
          "USER",
          "ADMIN",
          "SUPER_ADMIN",
          "ADMIN_OPERASIONAL",
          "PHARMACIST",
          "DOCTOR",
          "CASHIER",
          "MANAGER",
        ])
        .notNullable()
        .defaultTo("USER");

      table
        .enu("status", ["active", "inactive", "pending", "suspended"])
        .defaultTo("active");

      table.timestamp("email_verified", { useTz: true });
      table.string("work_location");
      table.string("image");
      table.timestamp("last_login", { useTz: true });

      table.timestamps(true, true); // created_at & updated_at otomatis
    });
  }

  // Tabel Tenants
  const tenantsExists = await knex.schema.hasTable("tenants");
  if (!tenantsExists) {
    await knex.schema.createTable("tenants", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.text("name").notNullable();
      table.string("code", 50).unique();
      table.timestamp("created_at").defaultTo(knex.fn.now());
      table.timestamp("updated_at").defaultTo(knex.fn.now());
    });
  }

  // Tabel Kategori Produk
  const productCategoriesExists = await knex.schema.hasTable(
    "product_categories"
  );
  if (!productCategoriesExists) {
    await knex.schema.createTable("product_categories", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.string("name", 255).notNullable();
      table.string("code", 50).unique();
      table.uuid("tenant_id").notNullable();
      table
        .foreign("tenant_id")
        .references("id")
        .inTable("tenants")
        .onDelete("CASCADE");
      table.timestamp("created_at").defaultTo(knex.fn.now());
      table.timestamp("updated_at").defaultTo(knex.fn.now());
    });
  }

  // Tabel Manufacturers / Pabrikan
  const manufacturersExists = await knex.schema.hasTable("manufacturers");
  if (!manufacturersExists) {
    await knex.schema.createTable("manufacturers", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.text("name").notNullable();
      table.string("code", 50).unique();
      table.uuid("tenant_id").notNullable();
      table
        .foreign("tenant_id")
        .references("id")
        .inTable("tenants")
        .onDelete("CASCADE");
      table.timestamp("created_at").defaultTo(knex.fn.now());
      table.timestamp("updated_at").defaultTo(knex.fn.now());
    });
  }

  const suppliersExists = await knex.schema.hasTable("suppliers");
  if (!suppliersExists) {
    await knex.schema.createTable("suppliers", (table) => {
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
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("users");
  await knex.schema.dropTableIfExists("suppliers");
  await knex.schema.dropTableIfExists("manufacturers");
  await knex.schema.dropTableIfExists("product_categories");
  await knex.schema.dropTableIfExists("tenants");
}
