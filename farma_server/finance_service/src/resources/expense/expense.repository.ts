import knex from "../../database/knex";
import { Expense } from "./expense.interface";

export class ExpenseRepository {
  public knex = knex;

  constructor() {}

  // Define controller methods here
  async create(expense: Expense): Promise<Expense> {
    const [result] = await this.knex("finance_expense")
      .insert(expense)
      .returning("*");
    return result;
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: Expense[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    let query = this.knex<Expense>('finance_expense').select('*');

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

  async findById(id: number): Promise<Expense | null> {
    return this.knex("finance_expense").where({ id }).first();
  }

  async update(id: number, expense: Partial<Expense>): Promise<Expense | null> {
    const [result] = await this.knex("finance_expense")
      .where({ id })
      .update(expense)
      .returning("*");
    return result || null;
  }

  async delete(id: number): Promise<number> {
    return this.knex("finance_expense").where({ id }).del();
  }
}
