import knex from "../../database/knex";
import { Warehouse } from "./warehouse.interface";

export class WarehouseRepository {
  constructor() {}

   async findAll(page: number = 1, limit: number = 10): Promise<{ data: Warehouse[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex.from<Warehouse>("warehouses");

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
  
  async findById(id: string): Promise<Warehouse | undefined> {
    return knex<Warehouse>("warehouses").where({ id }).first();
  }

  async create(data: Omit<Warehouse, "id" | "created_at" | "updated_at">): Promise<Warehouse> {
    const [created] = await knex<Warehouse>("warehouses")
      .insert(data)
      .returning("*");
    return created;
  }

  async update(id: string, data: Partial<Warehouse>): Promise<Warehouse | undefined> {
    const [updated] = await knex<Warehouse>("warehouses")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return updated;
  }

  async delete(id: string): Promise<number> {
    return knex<Warehouse>("warehouses").where({ id }).delete();
  }
}
