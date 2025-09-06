import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasTable("locations");
  if (!exists) {
    await knex.schema.createTable("locations", (table) => {
      table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.uuid("tenant_id").notNullable()
        .references("id").inTable("tenants").onDelete("CASCADE");
      
      table.string("code", 50).notNullable().unique();
      table.string("name", 255).notNullable();
      table.string("address").nullable();
      table.string("city").nullable();
      table.string("state").nullable();
      table.string("postal_code").nullable();
      table.string("country").defaultTo("Indonesia");

      table.enu("type", ["warehouse", "store", "office"], {
        useNative: true,
        enumName: "location_type_enum"
      }).notNullable().defaultTo("warehouse");

      table.boolean("is_active").defaultTo(true);

      table.timestamp("created_at").defaultTo(knex.fn.now());
      table.timestamp("updated_at").defaultTo(knex.fn.now());
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("locations");
  await knex.raw(`DROP TYPE IF EXISTS location_type_enum;`);
}
