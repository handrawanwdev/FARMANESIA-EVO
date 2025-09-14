import knex from "../../database/knex";
import { Manufacture } from "./manufacture.interface";

export class ManufactureRepository {
  constructor() {}

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: Manufacture[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex.from<Manufacture>("manufacture");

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
  
  async findById(id: string): Promise<Manufacture | undefined> {
    return knex<Manufacture>("manufacture").where({ id }).first();
  }

  async create(data: Omit<Manufacture, "id" | "created_at" | "updated_at">): Promise<Manufacture> {
    const [created] = await knex<Manufacture>("manufacture")
      .insert(data)
      .returning("*");
    return created;
  }

  async update(id: string, data: Partial<Manufacture>): Promise<Manufacture | undefined> {
    const [updated] = await knex<Manufacture>("manufacture")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return updated;
  }

  async delete(id: string): Promise<number> {
    return knex<Manufacture>("manufacture").where({ id }).delete();
  }
}
