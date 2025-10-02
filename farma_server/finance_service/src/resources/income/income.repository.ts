import knex from "../../database/knex"; // Adjust the path as necessary
import { Income } from "./income.interface";

export class IncomeRepository {
  private knex = knex; // Assume knex is properly initialized

  constructor() {}

  async create(income: Income): Promise<Income> {
    const [result] = await this.knex("finance_income")
      .insert(income)
      .returning("*");
    return result;
  }

  async findAll(
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Income[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    let query = this.knex<Income>("finance_income").select("*");

    const queryCount = this.knex
      .count("* as total")
      .from(this.knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
  }

  async findById(id: number): Promise<Income | null> {
    return this.knex("finance_income").where({ id }).first();
  }

  async update(id: number, income: Partial<Income>): Promise<Income | null> {
    const [result] = await this.knex("finance_income")
      .where({ id })
      .update(income)
      .returning("*");
    return result || null;
  }

  async delete(id: number): Promise<number> {
    return this.knex("finance_income").where({ id }).del();
  }
}
