import knex from "../../database/knex";
import { Rack } from "./rack.interface";

export class RackRepository {
  async findAll(page: number = 1, limit: number = 10): Promise<{ data: Rack[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex<Rack>("racks");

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

  async findById(id: string): Promise<Rack | undefined> {
    return knex<Rack>("racks").where({ id }).first();
  }

  async create(
    data: Omit<Rack, "id" | "created_at" | "updated_at">
  ): Promise<Rack> {
    const [created] = await knex<Rack>("racks").insert(data).returning("*");
    return created;
  }

  async update(id: string, data: Partial<Rack>): Promise<Rack | undefined> {
    const [updated] = await knex<Rack>("racks")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return updated;
  }

  async delete(id: string): Promise<number> {
    return knex<Rack>("racks").where({ id }).delete();
  }
}
