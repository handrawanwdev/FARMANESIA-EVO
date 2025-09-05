import knex from "../../database/knex";
import { DrugRegulation } from "./drugRegulation.interface";

export class DrugRegulationRepository {
  async create(data: Partial<DrugRegulation>) {
    const [regulation] = await knex("drug_regulations").insert(data).returning("*");
    return regulation;
  }

  async createTransaction(trx: any, data: Partial<DrugRegulation>) {
    const [regulation] = await trx("drug_regulations").insert(data).returning("*");
    return regulation;
  }

  async createTxMany(trx: any, data: Partial<DrugRegulation>[]) {
    const regulations = await trx("drug_regulations").insert(data).returning("*");
    return regulations;
  }

  async updateByProductIdTransaction(trx: any, product_id: string, data: Partial<DrugRegulation>) {
    const [regulation] = await trx("drug_regulations")
      .where({ product_id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return regulation;
  }

  async findAll(
    filter: Partial<DrugRegulation> = {},
    page: number = 1,
    limit: number = 10
  ) {
    const offset = (page - 1) * limit;
    const query = knex<DrugRegulation>("drug_regulations").where(filter);

    const totalResult = await query.clone().count<{ count: string }>("id as count");
    const total = totalResult ? parseInt(totalResult.count, 10) : 0;

    const data = await query.offset(offset).limit(limit).select("*");

    return { total, page, limit, data };
  }

  async findById(id: string) {
    return knex<DrugRegulation>("drug_regulations").where({ id }).first();
  }

  async update(id: string, data: Partial<DrugRegulation>) {
    const [regulation] = await knex("drug_regulations")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return regulation;
  }

  async delete(id: string) {
    return knex("drug_regulations").where({ id }).del();
  }
}
