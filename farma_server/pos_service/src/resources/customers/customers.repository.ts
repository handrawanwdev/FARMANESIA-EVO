
import knex from "../../database/knex";
import { Customers } from './customers.interface';

export class CustomersRepository {
  constructor() {}

  // Define controller methods here
   async findAll(page: number = 1, limit: number = 10): Promise<{ data: Customers[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex.from<Customers>("customers");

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
    const customer = await knex<Customers>("customers").where({ id }).first();
    return customer || null;
  }

  async create(customer: Partial<Customers>): Promise<Customers> {
    const trx = await knex.transaction();
    try {
      const [newCustomer] = await trx<Customers>("customers").insert(customer).returning("*");
      await trx("customer_group_members").insert({
        customer_id: newCustomer.id,
        customer_groups_id: customer.customer_groups_id!,
      });
      await trx.commit();
      return newCustomer;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async update(id: string, customer: Partial<Customers>): Promise<Customers | null> {
    const trx = await knex.transaction();
    try {
      const [updatedCustomer] = await trx<Customers>("customers").where({ id }).update(customer).returning("*");
      let existsCustomerGroup = await trx("customer_groups").where({ id: customer.customer_groups_id }).first();
      if (!existsCustomerGroup) throw new Error(`Customer Group ${customer.customer_groups_id} not found`);
      let existingGroupMember = await trx("customer_group_members").where({ customer_id: id }).first();
      if (existingGroupMember) {
        await trx("customer_group_members").where({ customer_id: id }).update({
          customer_groups_id: customer.customer_groups_id!,
        });
      } else {
        await trx("customer_group_members").insert({
          customer_id: id,
          customer_groups_id: customer.customer_groups_id!,
        });
      }
      await trx.commit();
      return updatedCustomer || null;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const rowsAffected = await knex<Customers>("customers").where({ id }).del();
    return rowsAffected > 0;
  }
}
