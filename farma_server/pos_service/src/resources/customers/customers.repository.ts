
import knex from "../../database/knex";
import { Customers } from './customers.interface';

export class CustomersRepository {
  constructor() {}

  // Define controller methods here
   async findAll(page: number = 1, limit: number = 10): Promise<{ data: Customers[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex.from<Customers>("contacts");

    const queryCount = knex
      .count("* as total")
      .from(knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
  }

  async findById(id: string): Promise<Customers | null> {
    const customer = await knex<Customers>("contacts").where({ id }).first();
    return customer || null;
  }

  async create(customer: Partial<Customers>): Promise<Customers> {
    const [newCustomer] = await knex<Customers>("contacts").insert(customer).returning("*");
    return newCustomer;
  }

  async update(id: string, customer: Partial<Customers>): Promise<Customers | null> {
    const [updatedCustomer] = await knex<Customers>("contacts").where({ id }).update(customer).returning("*");
    return updatedCustomer || null;
  }

  async delete(id: string): Promise<boolean> {
    const rowsAffected = await knex<Customers>("contacts").where({ id }).del();
    return rowsAffected > 0;
  }
}
