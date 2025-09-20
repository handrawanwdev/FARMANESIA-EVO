import knex from "../../database/knex"; // asumsi ada konfigurasi knex
import { BusinessInfo } from "./bussinessInfo.interface";

export class BusinessInfoRepository {
  private table = "business_info";

  async create(data: BusinessInfo): Promise<BusinessInfo> {
    const [result] = await knex(this.table).insert(data).returning("*");
    return result;
  }

  async findAll(page = 1, limit = 10): Promise<{ data: BusinessInfo[]; total: number; page: number; limit: number; }> {
    const offset = (page - 1) * limit;

    const query = knex(this.table).select("*").limit(limit).offset(offset);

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

  async findById(id: string): Promise<BusinessInfo | undefined> {
    return knex(this.table).where({ tenant_id:id }).first();
  }

  async update(id: string, data: Partial<BusinessInfo>): Promise<BusinessInfo> {
    const [result] = await knex(this.table).where({ tenant_id: id }).update(data).returning("*");
    if (!result) {
      await knex(this.table).insert({ tenant_id: id, ...data });
      const [newResult] = await knex(this.table).where({ tenant_id: id }).returning("*");
      return newResult;
    } else {
      return result;
    }
  }

  async delete(id: string): Promise<void> {
    await knex(this.table).where({ id }).del();
  }
}
