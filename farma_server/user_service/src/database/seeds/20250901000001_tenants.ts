import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  await knex("tenants").del();

  await knex("tenants").insert([
    {
      id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      name: "PT Sehat Sentosa",
      code: "TNT-001",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
