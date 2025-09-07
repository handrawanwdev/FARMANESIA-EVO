import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  await knex("suppliers").del();

  await knex("suppliers").insert([
    {
      id: "01991e68-bbf7-7857-9ca7-264af46a2c4c",
      tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
      supplier_code: "SUP-001",
      name: "PT Sumber Obat Sehat",
      company_name: "Sumber Obat Sehat Group",
      contact_person: "Budi Santoso",
      email: "supplier@example.com",
      phone: "021-555-1234",
      country: "Indonesia",
      payment_terms: "Net 30",
      currency: "IDR",
      created_by: "01991e68-bbf7-70f2-8ccb-0ea314f23acb",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}

