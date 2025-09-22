// supplier.repository.ts
import knex from "../../database/knex";
import { Supplier } from "./suppliers.interface";

export class SupplierRepository {
  async createSupplier(data: Partial<Supplier>) {
    const [supplier] = await knex("suppliers").insert(data).returning("*");
    return supplier;
  }

  async getSuppliers(
    page: number = 1,
    limit: number = 10,
    filter: Partial<Supplier> = {}
  ) {
    const offset = (page - 1) * limit;
    let query = knex.select(["*"]).from("suppliers");

    if (filter.name) {
      query = query.where("name", "like", `%${filter.name}%`);
    }
    if (filter.email) {
      query = query.where("email", "like", `%${filter.email}%`);
    }
    if (filter.phone) {
      query = query.where("phone", "like", `%${filter.phone}%`);
    }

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

  async getSupplierById(id: string) {
    return knex("suppliers").where({ id }).first();
  }

  async updateSupplier(id: string, data: Partial<Supplier>) {
    const [supplier] = await knex("suppliers")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return supplier;
  }

  async deleteSupplier(id: string) {
    return knex("suppliers").where({ id }).del();
  }

  async getProductsBySupplierId(supplierId: string, tenantId: string) {
    return  knex.from("suppliers as s")
    .select("s.id", "s.name")
    .select(
      knex.raw(`COALESCE(JSON_AGG(p.*) FILTER (WHERE p.id IS NOT NULL), '[]') as products`)
    )
    .leftJoin("products as p", "p.supplier_id", "s.id")
    .where("p.tenant_id", tenantId)
    .andWhere("s.id", supplierId)
    .groupBy("s.id").first();
  }
}
