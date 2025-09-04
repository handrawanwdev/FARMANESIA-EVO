// migrations/20250902123000_create_products.ts
import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTableIfNotExists("products", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("uuid_generate_v4()"));

    table.string("name").notNullable();
    table.string("sku").unique().nullable();
    table.text("description").nullable();
    table.string("category").notNullable();
    table.string("categoryColor").nullable();
    table.decimal("price", 12, 2).notNullable();
    table.integer("stock").defaultTo(0);
    table.string("unit").nullable();
    table.string("location").nullable();
    table.timestamp("expiry").nullable();
    table.string("supplier").nullable();
    table.uuid("supplierId").nullable();
    table.integer("reorderPoint").defaultTo(0);
    table.string("image").nullable();
    table.boolean("isToling").defaultTo(false);
    table.text("composition").nullable();
    table.uuid("tenantId").nullable();
    table.boolean("isActive").defaultTo(true);

    // soft delete
    table.timestamp("deletedAt").nullable().defaultTo(null);

    // timestamps
    table.timestamp("createdAt").notNullable().defaultTo(knex.fn.now());
    table.timestamp("updatedAt").notNullable().defaultTo(knex.fn.now());

    // indexes
    table.index(["category"]);
    table.index(["name"]);
    table.index(["supplierId"]);
    table.index(["tenantId"]);
    table.index(["isToling"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("products");
}
