import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  await knex("manufacturers").del();

  await knex("manufacturers").insert([
    {
      id: "01991ec4-47d8-7db2-8973-4e23df0781f3",
      name: "PT Kimia Farma",
      code: "MNF-KF",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
